import fs from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import {
  initialPersonalBiodata,
  PersonalBiodataConfig,
} from "@/data/personal-data";

const BLOB_STORE_NAME = "biodata-content";
const PUBLISHED_KEY = "published-v1";
const DRAFT_KEY = "draft-v1";
const LOCAL_STORE_PATH = path.join(
  process.cwd(),
  ".data",
  "biodata-store.json",
);

const PER_ATTEMPT_TIMEOUT_MS = 2500;
const PER_ATTEMPT_DEADLINE_MS = 3200;
const MAX_TRANSIENT_ATTEMPTS = 2;
const RETRY_DELAY_MS = 300;
const SHORT_CIRCUIT_STATUS = 418;

export interface StoredRecord {
  data: PersonalBiodataConfig;
  updatedAt: string;
  version: number;
}

export interface AdminCmsState {
  published: StoredRecord;
  draft: StoredRecord;
  hasUnpublishedChanges: boolean;
  storageBackend: "netlify-blobs" | "local-file";
}

interface LocalStoreFile {
  published?: StoredRecord;
  draft?: StoredRecord;
}

interface AttemptMeta {
  realStatus?: number;
  nfError?: string | null;
  nfRequestId?: string | null;
  errorName?: string;
  errorMessage?: string;
  retryable: boolean;
  elapsedMs?: number;
}

export class StorageUnavailableError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 503) {
    super(message);
    this.name = "StorageUnavailableError";
    this.statusCode = statusCode;
  }
}

let localFileWriteLock: Promise<unknown> = Promise.resolve();
let lastKnownGoodPublished: StoredRecord | null = null;

function sanitizeDefaultPublished(): PersonalBiodataConfig {
  return {
    ...initialPersonalBiodata,
    privacy: {
      ...initialPersonalBiodata.privacy,
      privatePreviewMode: false,
    },
  };
}

function isRunningOnNetlify(): boolean {
  return (
    process.env.NETLIFY === "true" ||
    Boolean(process.env.CONTEXT) ||
    Boolean(process.env.DEPLOY_ID)
  );
}

function getSafeContextPresence() {
  let hasSiteId = false;
  let hasToken = false;
  let hasEdgeUrl = false;
  let hasApiUrl = false;
  const globalCtx = (
    globalThis as typeof globalThis & { netlifyBlobsContext?: unknown }
  ).netlifyBlobsContext;
  const hasGlobalContext = typeof globalCtx === "string" && globalCtx.length > 0;
  const envCtx = process.env.NETLIFY_BLOBS_CONTEXT;
  const hasEnvContext = typeof envCtx === "string" && envCtx.length > 0;
  const raw = hasGlobalContext ? globalCtx : envCtx;

  if (typeof raw === "string" && raw.length > 0) {
    try {
      const parsed = JSON.parse(
        Buffer.from(raw, "base64").toString("utf-8"),
      ) as Record<string, unknown>;
      hasSiteId = Boolean(parsed.siteID);
      hasToken = Boolean(parsed.token);
      hasEdgeUrl = Boolean(parsed.edgeURL);
      hasApiUrl = Boolean(parsed.apiURL);
    } catch {
      // Malformed context string; keep booleans false without logging contents
    }
  }

  return {
    hasGlobalContext,
    hasEnvContext,
    hasSiteId,
    hasToken,
    hasEdgeUrl,
    hasApiUrl,
    hasManualSiteId: Boolean(process.env.NETLIFY_SITE_ID?.trim()),
    hasManualToken: Boolean(process.env.NETLIFY_AUTH_TOKEN?.trim()),
    onNetlify: isRunningOnNetlify(),
  };
}

function isMissingBlobsEnvError(err: unknown): boolean {
  if (!err) return false;
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("MissingBlobsEnvironmentError") ||
    (err instanceof Error && err.name === "MissingBlobsEnvironmentError")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withDeadline<T>(
  promise: Promise<T>,
  deadlineMs: number,
  label: string,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout after ${deadlineMs}ms during ${label}`));
    }, deadlineMs);
    if (typeof timer.unref === "function") {
      timer.unref();
    }

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/**
 * Wraps global fetch so Netlify Blobs cannot enter its internal 5s x 5 retry loop
 * (25s+ hang -> 30s Netlify function timeout). Real 2xx and 404 responses pass through
 * unchanged; error/abort responses return a synthetic 418 to short-circuit internal
 * retries and let our own bounded fast-retry logic handle them cleanly.
 */
function createBoundedBlobsFetch(meta: AttemptMeta): typeof globalThis.fetch {
  return async (input, init) => {
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(
        new Error(`Blobs fetch timed out after ${PER_ATTEMPT_TIMEOUT_MS}ms`),
      );
    }, PER_ATTEMPT_TIMEOUT_MS);
    if (typeof timeoutId.unref === "function") {
      timeoutId.unref();
    }

    const upstreamSignal = init?.signal;
    const onUpstreamAbort = () => controller.abort(upstreamSignal?.reason);
    if (upstreamSignal) {
      if (upstreamSignal.aborted) {
        controller.abort(upstreamSignal.reason);
      } else {
        upstreamSignal.addEventListener("abort", onUpstreamAbort, {
          once: true,
        });
      }
    }

    try {
      const res = await globalThis.fetch(input, {
        ...init,
        signal: controller.signal,
      });

      meta.elapsedMs = Date.now() - startedAt;
      meta.realStatus = res.status;
      meta.nfError = res.headers.get("x-nf-error");
      meta.nfRequestId = res.headers.get("x-nf-request-id");

      if (res.ok || res.status === 404) {
        meta.retryable = false;
        return res;
      }

      const isTransient =
        res.status === 429 || res.status >= 500 || res.status === 408;
      meta.retryable = isTransient;

      await res.body?.cancel().catch(() => undefined);

      return new Response(
        JSON.stringify({
          shortCircuited: true,
          status: res.status,
          nfError: meta.nfError ?? undefined,
          nfRequestId: meta.nfRequestId ?? undefined,
        }),
        {
          status: SHORT_CIRCUIT_STATUS,
          headers: { "content-type": "application/json" },
        },
      );
    } catch (err) {
      meta.elapsedMs = Date.now() - startedAt;
      meta.errorName = err instanceof Error ? err.name : "Error";
      meta.errorMessage = err instanceof Error ? err.message : String(err);
      meta.retryable = true;

      return new Response(
        JSON.stringify({
          shortCircuited: true,
          errorName: meta.errorName,
          errorMessage: meta.errorMessage,
        }),
        {
          status: SHORT_CIRCUIT_STATUS,
          headers: { "content-type": "application/json" },
        },
      );
    } finally {
      clearTimeout(timeoutId);
      if (upstreamSignal) {
        upstreamSignal.removeEventListener("abort", onUpstreamAbort);
      }
    }
  };
}

function getNetlifyBlobStore(meta: AttemptMeta) {
  const siteID = process.env.NETLIFY_SITE_ID?.trim();
  const token = process.env.NETLIFY_AUTH_TOKEN?.trim();
  const boundedFetch = createBoundedBlobsFetch(meta);

  if (siteID && token) {
    return getStore({
      name: BLOB_STORE_NAME,
      siteID,
      token,
      fetch: boundedFetch,
    });
  }
  return getStore({
    name: BLOB_STORE_NAME,
    fetch: boundedFetch,
  });
}

async function readLocalStoreFile(): Promise<LocalStoreFile> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    return JSON.parse(raw) as LocalStoreFile;
  } catch {
    return {};
  }
}

async function writeLocalStoreFile(next: LocalStoreFile): Promise<void> {
  const run = localFileWriteLock.then(async () => {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(
      LOCAL_STORE_PATH,
      JSON.stringify(next, null, 2),
      "utf-8",
    );
  });
  localFileWriteLock = run.catch(() => undefined);
  return run;
}

async function runBoundedBlobsOp<T>(
  opLabel: string,
  fn: (meta: AttemptMeta) => Promise<T>,
): Promise<T> {
  let lastMeta: AttemptMeta = { retryable: false };
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_TRANSIENT_ATTEMPTS; attempt += 1) {
    const meta: AttemptMeta = { retryable: false };
    const startedAt = Date.now();
    try {
      return await withDeadline(
        fn(meta),
        PER_ATTEMPT_DEADLINE_MS,
        `${opLabel} (attempt ${attempt})`,
      );
    } catch (err) {
      lastMeta = meta;
      lastError = err;

      if (isMissingBlobsEnvError(err)) {
        throw err;
      }

      const elapsedMs = Date.now() - startedAt;
      const shouldRetry =
        attempt < MAX_TRANSIENT_ATTEMPTS &&
        (meta.retryable ||
          (err instanceof Error && err.message.startsWith("Timeout after")));

      console.error("[biodata-storage] Blobs operation failed", {
        op: opLabel,
        attempt,
        elapsedMs,
        realStatus: meta.realStatus ?? null,
        nfError: meta.nfError ?? null,
        nfRequestId: meta.nfRequestId ?? null,
        errorName: meta.errorName ?? (err instanceof Error ? err.name : "Error"),
        errorMessage:
          meta.errorMessage ?? (err instanceof Error ? err.message : String(err)),
        context: getSafeContextPresence(),
        willRetry: shouldRetry,
      });

      if (!shouldRetry) {
        break;
      }
      await sleep(RETRY_DELAY_MS * attempt);
    }
  }

  const detail =
    lastMeta.realStatus !== undefined
      ? `HTTP ${lastMeta.realStatus}${lastMeta.nfError ? ` (${lastMeta.nfError})` : ""}`
      : lastMeta.errorMessage ||
        (lastError instanceof Error ? lastError.message : String(lastError));

  throw new StorageUnavailableError(
    `Persistent storage unavailable during ${opLabel}: ${detail}`,
  );
}

async function readKey(
  key: typeof PUBLISHED_KEY | typeof DRAFT_KEY,
): Promise<{
  record: StoredRecord | null;
  backend: "netlify-blobs" | "local-file";
}> {
  try {
    const value = await runBoundedBlobsOp(`read:${key}`, async (meta) => {
      const store = getNetlifyBlobStore(meta);
      return (await store.get(key, {
        type: "json",
      })) as StoredRecord | null;
    });
    return { record: value ?? null, backend: "netlify-blobs" };
  } catch (err) {
    if (isMissingBlobsEnvError(err) && !isRunningOnNetlify()) {
      const local = await readLocalStoreFile();
      const field = key === PUBLISHED_KEY ? local.published : local.draft;
      return { record: field ?? null, backend: "local-file" };
    }

    if (err instanceof StorageUnavailableError) {
      throw err;
    }

    console.error("[biodata-storage] Missing or invalid Netlify Blobs context", {
      op: `read:${key}`,
      context: getSafeContextPresence(),
      errorMessage: err instanceof Error ? err.message : String(err),
    });

    throw new StorageUnavailableError(
      "Persistent storage is not configured on this deployment.",
    );
  }
}

async function writeKey(
  key: typeof PUBLISHED_KEY | typeof DRAFT_KEY,
  record: StoredRecord,
): Promise<"netlify-blobs" | "local-file"> {
  try {
    await runBoundedBlobsOp(`write:${key}`, async (meta) => {
      const store = getNetlifyBlobStore(meta);
      await store.setJSON(key, record);
    });
    return "netlify-blobs";
  } catch (err) {
    if (isMissingBlobsEnvError(err) && !isRunningOnNetlify()) {
      const local = await readLocalStoreFile();
      if (key === PUBLISHED_KEY) {
        local.published = record;
      } else {
        local.draft = record;
      }
      await writeLocalStoreFile(local);
      return "local-file";
    }

    if (err instanceof StorageUnavailableError) {
      throw err;
    }

    console.error("[biodata-storage] Missing or invalid Netlify Blobs context", {
      op: `write:${key}`,
      context: getSafeContextPresence(),
      errorMessage: err instanceof Error ? err.message : String(err),
    });

    throw new StorageUnavailableError(
      "Failed to write to persistent storage on this deployment.",
    );
  }
}

export function normalizeBiodataPayload(
  incoming: Partial<PersonalBiodataConfig> | null | undefined,
): PersonalBiodataConfig {
  const base = sanitizeDefaultPublished();
  if (!incoming || typeof incoming !== "object") {
    return base;
  }

  const normalizeOptional = (
    val: string | null | undefined,
  ): string | null => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed.slice(0, 4000) : null;
  };

  const normalizePortraitSrc = (
    src: string | undefined,
    fallback: string,
  ): string => {
    if (!src || typeof src !== "string") return fallback;
    const trimmed = src.trim();
    if (trimmed.startsWith("/images/")) return trimmed;
    if (trimmed.startsWith("data:image/") && trimmed.length <= 2_200_000) {
      return trimmed;
    }
    return fallback;
  };

  const heroSrc = normalizePortraitSrc(
    incoming.hero?.portraitSrc,
    base.hero.portraitSrc,
  );
  const introSrc = normalizePortraitSrc(
    incoming.introduction?.portraitSrc,
    base.introduction.portraitSrc,
  );

  const mergedPrompts = base.introduction.storyPrompts.map((prompt) => {
    const match = incoming.introduction?.storyPrompts?.find(
      (p) => p.id === prompt.id,
    );
    const content = normalizeOptional(match?.content);
    return {
      ...prompt,
      content,
      confirmed: content !== null,
    };
  });

  const mergedBeyondItems = base.beyondWork.items.map((item) => {
    const match = incoming.beyondWork?.items?.find(
      (b) => b.id === item.id || b.category === item.category,
    );
    const caption = normalizeOptional(match?.caption);
    const title =
      typeof match?.title === "string" && match.title.trim().length > 0
        ? match.title.trim().slice(0, 120)
        : item.title;
    return {
      ...item,
      title,
      caption,
      confirmed: caption !== null,
    };
  });

  const mergeEditable = (
    inc: { value?: string | null } | undefined,
    def: {
      label: string;
      value: string | null;
      verified: boolean;
      placeholder: string;
      helperNote?: string;
    },
    baseVerified: boolean = false,
  ) => {
    const value = normalizeOptional(inc?.value);
    return {
      ...def,
      value: value ?? (baseVerified ? def.value : null),
      verified: Boolean(value ?? (baseVerified ? def.value : null)),
    };
  };

  const additionalLanguages = Array.isArray(
    incoming.personalDetails?.languagesKnown?.additionalLanguages,
  )
    ? incoming.personalDetails.languagesKnown.additionalLanguages
        .filter((l): l is string => typeof l === "string")
        .map((l) => l.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 12)
    : base.personalDetails.languagesKnown.additionalLanguages;

  return {
    ...base,
    hero: {
      ...base.hero,
      originLine:
        normalizeOptional(incoming.hero?.originLine) ?? base.hero.originLine,
      portraitSrc: heroSrc,
      portraitIsPlaceholder:
        heroSrc === base.hero.portraitSrc &&
        heroSrc.endsWith("-placeholder.svg"),
      portraitAlt: heroSrc.startsWith("data:image/")
        ? "Portrait photograph of Praveen Kumar Kuntolla"
        : base.hero.portraitAlt,
    },
    introduction: {
      ...base.introduction,
      verifiedOpening:
        normalizeOptional(incoming.introduction?.verifiedOpening) ??
        base.introduction.verifiedOpening,
      portraitSrc: introSrc,
      portraitIsPlaceholder:
        introSrc === base.introduction.portraitSrc &&
        introSrc.endsWith("-placeholder.svg"),
      portraitAlt: introSrc.startsWith("data:image/")
        ? "Personal photograph of Praveen Kumar Kuntolla"
        : base.introduction.portraitAlt,
      storyPrompts: mergedPrompts,
    },
    personalDetails: {
      ...base.personalDetails,
      dateOfBirth: mergeEditable(
        incoming.personalDetails?.dateOfBirth,
        base.personalDetails.dateOfBirth,
      ),
      height: mergeEditable(
        incoming.personalDetails?.height,
        base.personalDetails.height,
      ),
      hometown: mergeEditable(
        incoming.personalDetails?.hometown,
        base.personalDetails.hometown,
        true,
      ),
      currentLocation: mergeEditable(
        incoming.personalDetails?.currentLocation,
        base.personalDetails.currentLocation,
        true,
      ),
      nationality: mergeEditable(
        incoming.personalDetails?.nationality,
        base.personalDetails.nationality,
      ),
      maritalStatus: mergeEditable(
        incoming.personalDetails?.maritalStatus,
        base.personalDetails.maritalStatus,
      ),
      languagesKnown: {
        ...base.personalDetails.languagesKnown,
        additionalLanguages,
      },
    },
    family: {
      ...base.family,
      fatherName: mergeEditable(
        incoming.family?.fatherName,
        base.family.fatherName,
      ),
      motherName: mergeEditable(
        incoming.family?.motherName,
        base.family.motherName,
      ),
      familyLocation: mergeEditable(
        incoming.family?.familyLocation,
        base.family.familyLocation,
      ),
      siblings: mergeEditable(incoming.family?.siblings, base.family.siblings),
      familyBackground: mergeEditable(
        incoming.family?.familyBackground,
        base.family.familyBackground,
      ),
    },
    beyondWork: {
      ...base.beyondWork,
      items: mergedBeyondItems,
    },
  };
}

/**
 * PUBLIC READ ONLY: Returns strictly the published snapshot for `/`.
 * Never reads or returns draft data.
 *
 * - Confirmed `404` / no published record yet -> returns baseline verified defaults.
 * - Valid `200` record -> updates last-known-good cache and returns published content.
 * - Transient storage failure -> serves last-known-good published cache if available;
 *   otherwise throws StorageUnavailableError rather than silently replacing potentially
 *   newer published content with outdated hardcoded defaults.
 */
export async function getPublishedBiodata(): Promise<PersonalBiodataConfig> {
  try {
    const { record } = await readKey(PUBLISHED_KEY);
    if (record?.data) {
      const normalized = normalizeBiodataPayload(record.data);
      lastKnownGoodPublished = {
        ...record,
        data: normalized,
      };
      return normalized;
    }
    return sanitizeDefaultPublished();
  } catch (err) {
    if (lastKnownGoodPublished?.data) {
      console.warn(
        "[biodata-storage] Serving last-known-good published snapshot after transient read failure",
        {
          version: lastKnownGoodPublished.version,
          updatedAt: lastKnownGoodPublished.updatedAt,
          errorMessage: err instanceof Error ? err.message : String(err),
        },
      );
      return lastKnownGoodPublished.data;
    }
    throw err;
  }
}

/**
 * ADMIN / PREVIEW ONLY: Must only be called after server authentication succeeds.
 */
export async function getAdminCmsState(): Promise<AdminCmsState> {
  const [pubRes, draftRes] = await Promise.all([
    readKey(PUBLISHED_KEY),
    readKey(DRAFT_KEY),
  ]);

  const nowIso = new Date().toISOString();
  const defaultData = sanitizeDefaultPublished();

  const published: StoredRecord = pubRes.record
    ? {
        ...pubRes.record,
        data: normalizeBiodataPayload(pubRes.record.data),
      }
    : { data: defaultData, updatedAt: nowIso, version: 0 };

  if (pubRes.record) {
    lastKnownGoodPublished = published;
  }

  const draft: StoredRecord = draftRes.record
    ? {
        ...draftRes.record,
        data: normalizeBiodataPayload(draftRes.record.data),
      }
    : { data: published.data, updatedAt: published.updatedAt, version: 0 };

  const hasUnpublishedChanges =
    JSON.stringify(draft.data) !== JSON.stringify(published.data);

  return {
    published,
    draft,
    hasUnpublishedChanges,
    storageBackend: draftRes.backend,
  };
}

export async function saveAdminDraft(
  incomingData: Partial<PersonalBiodataConfig>,
): Promise<AdminCmsState> {
  const current = await getAdminCmsState();
  const normalized = normalizeBiodataPayload(incomingData);

  const nextDraft: StoredRecord = {
    data: normalized,
    updatedAt: new Date().toISOString(),
    version: current.draft.version + 1,
  };

  await writeKey(DRAFT_KEY, nextDraft);
  return getAdminCmsState();
}

export async function publishAdminDraft(): Promise<AdminCmsState> {
  const current = await getAdminCmsState();
  const nowIso = new Date().toISOString();

  const nextPublished: StoredRecord = {
    data: normalizeBiodataPayload(current.draft.data),
    updatedAt: nowIso,
    version: current.published.version + 1,
  };

  await writeKey(PUBLISHED_KEY, nextPublished);
  lastKnownGoodPublished = nextPublished;
  return getAdminCmsState();
}

export async function discardAdminDraft(): Promise<AdminCmsState> {
  const current = await getAdminCmsState();
  const nextDraft: StoredRecord = {
    data: normalizeBiodataPayload(current.published.data),
    updatedAt: new Date().toISOString(),
    version: current.draft.version + 1,
  };

  await writeKey(DRAFT_KEY, nextDraft);
  return getAdminCmsState();
}

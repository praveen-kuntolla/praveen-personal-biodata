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

let localFileWriteLock: Promise<unknown> = Promise.resolve();

function sanitizeDefaultPublished(): PersonalBiodataConfig {
  return {
    ...initialPersonalBiodata,
    privacy: {
      ...initialPersonalBiodata.privacy,
      privatePreviewMode: false,
    },
  };
}

function getNetlifyBlobStore() {
  const siteID = process.env.NETLIFY_SITE_ID?.trim();
  const token = process.env.NETLIFY_AUTH_TOKEN?.trim();

  if (siteID && token) {
    return getStore({ name: BLOB_STORE_NAME, siteID, token });
  }
  return getStore({ name: BLOB_STORE_NAME });
}

function isRunningOnNetlify(): boolean {
  return (
    process.env.NETLIFY === "true" ||
    Boolean(process.env.CONTEXT) ||
    Boolean(process.env.DEPLOY_ID)
  );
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

async function readKey(
  key: typeof PUBLISHED_KEY | typeof DRAFT_KEY,
): Promise<{
  record: StoredRecord | null;
  backend: "netlify-blobs" | "local-file";
}> {
  try {
    const store = getNetlifyBlobStore();
    const value = (await store.get(key, {
      type: "json",
    })) as StoredRecord | null;
    return { record: value ?? null, backend: "netlify-blobs" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isMissingBlobsEnv =
      message.includes("MissingBlobsEnvironmentError") ||
      (err instanceof Error && err.name === "MissingBlobsEnvironmentError");

    if (isMissingBlobsEnv && !isRunningOnNetlify()) {
      const local = await readLocalStoreFile();
      const field = key === PUBLISHED_KEY ? local.published : local.draft;
      return { record: field ?? null, backend: "local-file" };
    }

    throw new Error(
      `Persistent storage unavailable (${message}). Ensure Netlify Blobs is enabled on your site.`,
    );
  }
}

async function writeKey(
  key: typeof PUBLISHED_KEY | typeof DRAFT_KEY,
  record: StoredRecord,
): Promise<"netlify-blobs" | "local-file"> {
  try {
    const store = getNetlifyBlobStore();
    await store.setJSON(key, record);
    return "netlify-blobs";
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isMissingBlobsEnv =
      message.includes("MissingBlobsEnvironmentError") ||
      (err instanceof Error && err.name === "MissingBlobsEnvironmentError");

    if (isMissingBlobsEnv && !isRunningOnNetlify()) {
      const local = await readLocalStoreFile();
      if (key === PUBLISHED_KEY) {
        local.published = record;
      } else {
        local.draft = record;
      }
      await writeLocalStoreFile(local);
      return "local-file";
    }

    throw new Error(
      `Failed to persist data to Netlify Blobs (${message}).`,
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

  const normalizeOptional = (val: string | null | undefined): string | null => {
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
    if (
      trimmed.startsWith("data:image/") &&
      trimmed.length <= 2_200_000
    ) {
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
    def: { label: string; value: string | null; verified: boolean; placeholder: string; helperNote?: string },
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
        heroSrc === base.hero.portraitSrc && heroSrc.endsWith("-placeholder.svg"),
      portraitAlt:
        heroSrc.startsWith("data:image/")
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
      portraitAlt:
        introSrc.startsWith("data:image/")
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
      siblings: mergeEditable(
        incoming.family?.siblings,
        base.family.siblings,
      ),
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
 */
export async function getPublishedBiodata(): Promise<PersonalBiodataConfig> {
  try {
    const { record } = await readKey(PUBLISHED_KEY);
    if (record?.data) {
      return normalizeBiodataPayload(record.data);
    }
  } catch {
    // On initial cold load before any publish, safely serve verified default
    if (isRunningOnNetlify()) {
      return sanitizeDefaultPublished();
    }
  }
  return sanitizeDefaultPublished();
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

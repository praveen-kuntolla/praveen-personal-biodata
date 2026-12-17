"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Eye,
  Globe,
  ImagePlus,
  LogOut,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  calculateAge,
  formatDateOfBirth,
  PersonalBiodataConfig,
} from "@/data/personal-data";
import type { AdminCmsState } from "@/lib/server/storage";

type AdminTab = "story" | "details" | "family" | "beyond" | "portraits";

const LEGACY_DRAFT_KEY = "praveen_biodata_private_draft_v1";
const LEGACY_BACKUP_KEY = "praveen_biodata_legacy_backup_v1";
const LEGACY_MIGRATED_KEY = "praveen_biodata_migrated_v1";

const legacyListeners = new Set<() => void>();
let cachedLegacyRaw: string | null = null;
let cachedLegacyParsed: PersonalBiodataConfig | null = null;

function subscribeLegacyStore(listener: () => void): () => void {
  legacyListeners.add(listener);
  return () => legacyListeners.delete(listener);
}

function getLegacyDraftSnapshot(): PersonalBiodataConfig | null {
  if (typeof window === "undefined") return null;
  try {
    if (window.localStorage.getItem(LEGACY_MIGRATED_KEY) === "true") {
      cachedLegacyRaw = null;
      cachedLegacyParsed = null;
      return null;
    }
    const raw = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) {
      cachedLegacyRaw = null;
      cachedLegacyParsed = null;
      return null;
    }
    if (raw === cachedLegacyRaw) {
      return cachedLegacyParsed;
    }
    const parsed = JSON.parse(raw) as PersonalBiodataConfig;
    if (parsed && parsed.personalDetails && parsed.hero) {
      cachedLegacyRaw = raw;
      cachedLegacyParsed = parsed;
      return parsed;
    }
  } catch {
    // Ignore malformed localStorage
  }
  return null;
}

function notifyLegacyStore() {
  cachedLegacyRaw = null;
  cachedLegacyParsed = null;
  legacyListeners.forEach((fn) => fn());
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "story", label: "Hero & Story" },
  { id: "details", label: "Personal Details" },
  { id: "family", label: "Family" },
  { id: "beyond", label: "Beyond Everyday" },
  { id: "portraits", label: "Portraits" },
];

export function AdminDashboard({
  initialState,
}: {
  initialState: AdminCmsState;
}) {
  const router = useRouter();
  const [cmsState, setCmsState] = useState<AdminCmsState>(initialState);
  const [draft, setDraft] = useState<PersonalBiodataConfig>(
    initialState.draft.data,
  );
  const [activeTab, setActiveTab] = useState<AdminTab>("story");
  const [languagesInput, setLanguagesInput] = useState(() =>
    initialState.draft.data.personalDetails.languagesKnown.additionalLanguages.join(
      ", ",
    ),
  );

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const legacyBrowserDraft = useSyncExternalStore(
    subscribeLegacyStore,
    getLegacyDraftSnapshot,
    () => null,
  );
  const showLegacyImportBanner =
    Boolean(legacyBrowserDraft) &&
    (initialState.draft.version > 0 || initialState.published.version > 0);

  const hasUnsavedInEditor = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(cmsState.draft.data);
  }, [draft, cmsState.draft.data]);

  const hasUnpublishedVsLive = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(cmsState.published.data);
  }, [draft, cmsState.published.data]);

  const liveAgePreview = useMemo(() => {
    return calculateAge(draft.personalDetails.dateOfBirth.value);
  }, [draft.personalDetails.dateOfBirth.value]);

  const formattedDobPreview = useMemo(() => {
    return formatDateOfBirth(draft.personalDetails.dateOfBirth.value);
  }, [draft.personalDetails.dateOfBirth.value]);

  const saveDraftToServer = useCallback(
    async (payload: PersonalBiodataConfig, noticeText?: string) => {
      setSaving(true);
      setStatusNotice(null);
      try {
        const res = await fetch("/api/admin/draft", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: payload }),
        });
        const json = (await res.json().catch(() => ({}))) as AdminCmsState & {
          error?: string;
        };
        if (res.status === 401) {
          router.push("/admin/login");
          return null;
        }
        if (!res.ok) {
          throw new Error(json.error || "Failed to save draft.");
        }
        setCmsState(json);
        setDraft(json.draft.data);
        setLanguagesInput(
          json.draft.data.personalDetails.languagesKnown.additionalLanguages.join(
            ", ",
          ),
        );
        setStatusNotice({
          type: "success",
          text: noticeText ?? "Draft saved privately on server.",
        });
        return json;
      } catch (err) {
        setStatusNotice({
          type: "error",
          text: err instanceof Error ? err.message : "Failed to save draft.",
        });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [router],
  );

  // Auto-migrate legacy browser draft on first fresh server boot (async callback only)
  useEffect(() => {
    if (
      !legacyBrowserDraft ||
      initialState.draft.version !== 0 ||
      initialState.published.version !== 0
    ) {
      return;
    }

    let cancelled = false;
    const raw = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (raw) {
      try {
        window.localStorage.setItem(LEGACY_BACKUP_KEY, raw);
      } catch {
        // Ignore quota errors
      }
    }

    void fetch("/api/admin/draft", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: legacyBrowserDraft }),
    })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as AdminCmsState;
        if (cancelled) return;
        window.localStorage.setItem(LEGACY_MIGRATED_KEY, "true");
        window.localStorage.removeItem(LEGACY_DRAFT_KEY);
        notifyLegacyStore();
        setCmsState(json);
        setDraft(json.draft.data);
        setLanguagesInput(
          json.draft.data.personalDetails.languagesKnown.additionalLanguages.join(
            ", ",
          ),
        );
        setStatusNotice({
          type: "success",
          text: "Safely migrated your previous browser draft to persistent server storage.",
        });
      })
      .catch(() => {
        // Leave localStorage intact if migration network call failed
      });

    return () => {
      cancelled = true;
    };
  }, [
    legacyBrowserDraft,
    initialState.draft.version,
    initialState.published.version,
  ]);

  const handleImportLegacyDraft = async () => {
    if (!legacyBrowserDraft) return;
    try {
      const raw = window.localStorage.getItem(LEGACY_DRAFT_KEY);
      if (raw) {
        window.localStorage.setItem(LEGACY_BACKUP_KEY, raw);
      }
    } catch {
      // Ignore quota errors
    }
    const saved = await saveDraftToServer(
      legacyBrowserDraft,
      "Imported browser draft to server draft storage.",
    );
    if (saved) {
      window.localStorage.setItem(LEGACY_MIGRATED_KEY, "true");
      window.localStorage.removeItem(LEGACY_DRAFT_KEY);
      notifyLegacyStore();
    }
  };

  const handleDismissLegacyDraft = () => {
    try {
      window.localStorage.setItem(LEGACY_MIGRATED_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    notifyLegacyStore();
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: draft }),
      });
      const json = (await res.json().catch(() => ({}))) as AdminCmsState & {
        error?: string;
      };
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        throw new Error(json.error || "Failed to publish.");
      }
      setCmsState(json);
      setDraft(json.draft.data);
      setStatusNotice({
        type: "success",
        text: "Published successfully! Public visitors on / now see the latest version.",
      });
      router.refresh();
    } catch (err) {
      setStatusNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to publish.",
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscard = async () => {
    setDiscarding(true);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/admin/discard", { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as AdminCmsState & {
        error?: string;
      };
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        throw new Error(json.error || "Failed to discard draft.");
      }
      setCmsState(json);
      setDraft(json.draft.data);
      setLanguagesInput(
        json.draft.data.personalDetails.languagesKnown.additionalLanguages.join(
          ", ",
        ),
      );
      setStatusNotice({
        type: "info",
        text: "Draft reverted to the currently published version.",
      });
    } catch (err) {
      setStatusNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to discard draft.",
      });
    } finally {
      setDiscarding(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handlePortraitUpload = (
    target: "hero" | "introduction",
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setStatusNotice({
        type: "error",
        text: "Please select an image smaller than 1.5 MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      setDraft((prev) => {
        if (target === "hero") {
          return {
            ...prev,
            hero: {
              ...prev.hero,
              portraitSrc: dataUrl,
              portraitIsPlaceholder: false,
              portraitAlt: "Portrait photograph of Praveen Kumar Kuntolla",
            },
          };
        }
        return {
          ...prev,
          introduction: {
            ...prev.introduction,
            portraitSrc: dataUrl,
            portraitIsPlaceholder: false,
            portraitAlt: "Personal photograph of Praveen Kumar Kuntolla",
          },
        };
      });
    };
    reader.readAsDataURL(file);
  };

  const updateDetailField = (
    key:
      | "dateOfBirth"
      | "height"
      | "hometown"
      | "currentLocation"
      | "nationality"
      | "maritalStatus",
    value: string,
  ) => {
    setDraft((prev) => ({
      ...prev,
      personalDetails: {
        ...prev.personalDetails,
        [key]: {
          ...prev.personalDetails[key],
          value: value.trim().length > 0 ? value : null,
          verified: value.trim().length > 0,
        },
      },
    }));
  };

  const updateFamily = (
    key:
      | "fatherName"
      | "motherName"
      | "familyLocation"
      | "siblings"
      | "familyBackground",
    value: string,
  ) => {
    setDraft((prev) => ({
      ...prev,
      family: {
        ...prev.family,
        [key]: {
          ...prev.family[key],
          value: value.trim().length > 0 ? value : null,
          verified: value.trim().length > 0,
        },
      },
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] px-4 py-8 text-[#111111] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Bar */}
        <header className="apple-card flex flex-col gap-4 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/[0.09] px-3 py-1 text-xs font-medium text-[#0071E3]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin Studio</span>
              </span>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                  hasUnpublishedVsLive
                    ? "bg-[#8B5CF6]/[0.1] text-[#8B5CF6]"
                    : "bg-black/[0.05] text-[#6E6E73]"
                }`}
              >
                {hasUnpublishedVsLive
                  ? "Unpublished Draft Changes"
                  : "Live & Up to Date"}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em]">
              Praveen Kumar Kuntolla — Biodata Editor
            </h1>
            <p className="mt-1 text-xs text-[#6E6E73]">
              Storage: {cmsState.storageBackend === "netlify-blobs" ? "Netlify Blobs (Persistent)" : "Local Server File (Dev)"} ·{" "}
              Published v{cmsState.published.version} · Draft v
              {cmsState.draft.version}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/preview"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition hover:border-[#0071E3]/40 hover:text-[#0071E3]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview Draft</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-medium text-[#6E6E73] transition hover:text-[#111111]"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Public Site</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-medium text-[#6E6E73] transition hover:text-[#FF3040]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Legacy localStorage Draft Prompt */}
        {showLegacyImportBanner ? (
          <div className="apple-card flex flex-col justify-between gap-4 rounded-3xl border-[#0071E3]/25 bg-white p-5 sm:flex-row sm:items-center">
            <div className="text-xs leading-relaxed text-[#6E6E73]">
              <p className="font-semibold text-[#111111]">
                Previous Browser Draft Found
              </p>
              <p className="mt-0.5">
                You have earlier edits saved in browser localStorage. Import them
                into your server draft or keep the current server draft.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={handleDismissLegacyDraft}
                className="rounded-full border border-black/[0.08] px-3.5 py-1.5 text-xs font-medium text-[#6E6E73]"
              >
                Keep Server Draft
              </button>
              <button
                type="button"
                onClick={handleImportLegacyDraft}
                className="rounded-full bg-[#0071E3] px-4 py-1.5 text-xs font-medium text-white"
              >
                Import Browser Draft
              </button>
            </div>
          </div>
        ) : null}

        {/* Status Feedback */}
        {statusNotice ? (
          <div
            role="status"
            className={`rounded-2xl border px-5 py-3.5 text-xs font-medium ${
              statusNotice.type === "error"
                ? "border-[#FF3040]/25 bg-[#FF3040]/[0.06] text-[#FF3040]"
                : statusNotice.type === "success"
                  ? "border-[#0071E3]/25 bg-[#0071E3]/[0.06] text-[#0071E3]"
                  : "border-black/[0.08] bg-white text-[#111111]"
            }`}
          >
            {statusNotice.text}
          </div>
        ) : null}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? "bg-[#111111] text-white"
                    : "border border-black/[0.07] bg-white text-[#6E6E73] hover:text-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Editor Body */}
        <section className="apple-card rounded-[2rem] p-6 sm:p-8">
          {activeTab === "story" ? (
            <div className="space-y-5">
              <FieldGroup
                id="hero-origin"
                label="Hero Origin Line"
                value={draft.hero.originLine}
                onChange={(val) =>
                  setDraft((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, originLine: val },
                  }))
                }
              />

              <TextAreaGroup
                id="intro-opening"
                label="Personal Introduction Opening"
                rows={4}
                value={draft.introduction.verifiedOpening}
                onChange={(val) =>
                  setDraft((prev) => ({
                    ...prev,
                    introduction: {
                      ...prev.introduction,
                      verifiedOpening: val,
                    },
                  }))
                }
              />

              <div className="grid gap-4 pt-2">
                {draft.introduction.storyPrompts.map((prompt) => (
                  <TextAreaGroup
                    key={prompt.id}
                    id={`story-${prompt.id}`}
                    label={prompt.title}
                    placeholder={prompt.prompt}
                    rows={3}
                    value={prompt.content ?? ""}
                    onChange={(val) =>
                      setDraft((prev) => ({
                        ...prev,
                        introduction: {
                          ...prev.introduction,
                          storyPrompts: prev.introduction.storyPrompts.map(
                            (item) =>
                              item.id === prompt.id
                                ? {
                                    ...item,
                                    content:
                                      val.trim().length > 0 ? val : null,
                                    confirmed: val.trim().length > 0,
                                  }
                                : item,
                          ),
                        },
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === "details" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#0071E3]/15 bg-[#F8F9FB] p-4 sm:col-span-2">
                <label
                  htmlFor="dob-admin"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
                >
                  Date of Birth (Calculates Age Dynamically)
                </label>
                <input
                  id="dob-admin"
                  type="date"
                  value={draft.personalDetails.dateOfBirth.value ?? ""}
                  onChange={(e) =>
                    updateDetailField("dateOfBirth", e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-black/[0.1] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#0071E3] focus:outline-none sm:max-w-xs"
                />
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6E6E73]">
                  <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" aria-hidden="true" />
                  <span>
                    {liveAgePreview !== null && formattedDobPreview
                      ? `${formattedDobPreview} · Computed Age: ${liveAgePreview} Years`
                      : "Enter a date of birth to automatically calculate current age."}
                  </span>
                </p>
              </div>

              <FieldGroup
                id="height-admin"
                label="Height"
                placeholder='e.g., 5&apos;10" (178 cm)'
                value={draft.personalDetails.height.value ?? ""}
                onChange={(val) => updateDetailField("height", val)}
              />

              <FieldGroup
                id="nationality-admin"
                label="Nationality"
                placeholder="e.g., Indian"
                value={draft.personalDetails.nationality.value ?? ""}
                onChange={(val) => updateDetailField("nationality", val)}
              />

              <FieldGroup
                id="marital-admin"
                label="Marital Status"
                placeholder="e.g., Never Married"
                value={draft.personalDetails.maritalStatus.value ?? ""}
                onChange={(val) => updateDetailField("maritalStatus", val)}
              />

              <FieldGroup
                id="hometown-admin"
                label="Hometown"
                placeholder="Nizamabad, India"
                value={draft.personalDetails.hometown.value ?? ""}
                onChange={(val) => updateDetailField("hometown", val)}
              />

              <FieldGroup
                id="location-admin"
                label="Current Location"
                placeholder="Sri Lanka"
                value={draft.personalDetails.currentLocation.value ?? ""}
                onChange={(val) => updateDetailField("currentLocation", val)}
              />

              <FieldGroup
                id="languages-admin"
                label="Additional Languages (English verified)"
                placeholder="e.g., Telugu, Hindi"
                value={languagesInput}
                onChange={(val) => {
                  setLanguagesInput(val);
                  const cleaned = val
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  setDraft((prev) => ({
                    ...prev,
                    personalDetails: {
                      ...prev.personalDetails,
                      languagesKnown: {
                        ...prev.personalDetails.languagesKnown,
                        additionalLanguages: cleaned,
                      },
                    },
                  }));
                }}
              />
            </div>
          ) : null}

          {activeTab === "family" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <FieldGroup
                id="father-admin"
                label="Father's Name"
                placeholder="Enter father's name"
                value={draft.family.fatherName.value ?? ""}
                onChange={(val) => updateFamily("fatherName", val)}
              />
              <FieldGroup
                id="mother-admin"
                label="Mother's Name"
                placeholder="Enter mother's name"
                value={draft.family.motherName.value ?? ""}
                onChange={(val) => updateFamily("motherName", val)}
              />
              <FieldGroup
                id="family-loc-admin"
                label="Family Location"
                placeholder="e.g., Nizamabad, India"
                value={draft.family.familyLocation.value ?? ""}
                onChange={(val) => updateFamily("familyLocation", val)}
              />
              <FieldGroup
                id="siblings-admin"
                label="Siblings"
                placeholder="e.g., 2 Elder Sisters"
                value={draft.family.siblings.value ?? ""}
                onChange={(val) => updateFamily("siblings", val)}
              />
              <div className="sm:col-span-2">
                <TextAreaGroup
                  id="family-bg-admin"
                  label="Family Background"
                  rows={4}
                  placeholder="Share a warm note about your family..."
                  value={draft.family.familyBackground.value ?? ""}
                  onChange={(val) => updateFamily("familyBackground", val)}
                />
              </div>
            </div>
          ) : null}

          {activeTab === "beyond" ? (
            <div className="space-y-5">
              {draft.beyondWork.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-black/[0.06] bg-[#F8F9FB] p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3]">
                    {item.category}
                  </p>
                  <div className="mt-3 grid gap-3">
                    <FieldGroup
                      id={`beyond-title-${item.id}`}
                      label="Title"
                      value={item.title}
                      onChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          beyondWork: {
                            ...prev.beyondWork,
                            items: prev.beyondWork.items.map((b) =>
                              b.id === item.id ? { ...b, title: val } : b,
                            ),
                          },
                        }))
                      }
                    />
                    <TextAreaGroup
                      id={`beyond-caption-${item.id}`}
                      label="Description / Caption"
                      rows={3}
                      placeholder="Write your reflection or story..."
                      value={item.caption ?? ""}
                      onChange={(val) =>
                        setDraft((prev) => ({
                          ...prev,
                          beyondWork: {
                            ...prev.beyondWork,
                            items: prev.beyondWork.items.map((b) =>
                              b.id === item.id
                                ? {
                                    ...b,
                                    caption:
                                      val.trim().length > 0 ? val : null,
                                    confirmed: val.trim().length > 0,
                                  }
                                : b,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "portraits" ? (
            <div className="space-y-5">
              <p className="text-xs leading-relaxed text-[#6E6E73]">
                Upload approved Hero and Introduction portrait photographs
                (max 1.5 MB each) to persist them in server storage, or keep the
                default local files under <code className="font-mono">/public/images/</code>.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <PortraitUploader
                  label="Hero Portrait"
                  currentSrc={draft.hero.portraitSrc}
                  onUpload={(e) => handlePortraitUpload("hero", e)}
                />
                <PortraitUploader
                  label="Introduction Portrait"
                  currentSrc={draft.introduction.portraitSrc}
                  onUpload={(e) => handlePortraitUpload("introduction", e)}
                />
              </div>
            </div>
          ) : null}
        </section>

        {/* Action Footer */}
        <footer className="apple-card flex flex-wrap items-center justify-between gap-3 rounded-[2rem] p-5 sm:px-8">
          <button
            type="button"
            onClick={handleDiscard}
            disabled={discarding || saving || publishing}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2.5 text-xs font-medium text-[#6E6E73] transition hover:text-[#111111] disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{discarding ? "Discarding..." : "Discard Draft Changes"}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void saveDraftToServer(draft)}
              disabled={saving || publishing}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-5 py-2.5 text-xs font-medium text-[#111111] transition hover:border-[#0071E3] hover:text-[#0071E3] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {saving
                  ? "Saving..."
                  : hasUnsavedInEditor
                    ? "Save Draft"
                    : "Save Draft"}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-medium text-white transition hover:bg-[#0071E3] disabled:opacity-50"
            >
              {publishing ? (
                <span>Publishing...</span>
              ) : !hasUnpublishedVsLive ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publish Live</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publish to Public Site</span>
                </>
              )}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function FieldGroup({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-black/[0.1] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#0071E3] focus:outline-none"
      />
    </div>
  );
}

function TextAreaGroup({
  id,
  label,
  value,
  placeholder,
  rows = 3,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  rows?: number;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-black/[0.1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#111111] focus:border-[#0071E3] focus:outline-none"
      />
    </div>
  );
}

function PortraitUploader({
  label,
  currentSrc,
  onUpload,
}: {
  label: string;
  currentSrc: string;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-[#F8F9FB] p-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#111111]">{label}</p>
        <p className="mt-0.5 truncate font-mono text-[11px] text-[#6E6E73]">
          {currentSrc.startsWith("data:")
            ? "Custom uploaded portrait"
            : currentSrc}
        </p>
      </div>
      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#0071E3] hover:text-[#0071E3]">
        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Upload</span>
        <input
          type="file"
          accept="image/*"
          onChange={onUpload}
          className="sr-only"
        />
      </label>
    </div>
  );
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "motion/react";
import {
  BeyondCategory,
  calculateAge,
  formatDateOfBirth,
  initialPersonalBiodata,
  PersonalBiodataConfig,
} from "@/data/personal-data";

export type EditorTab =
  | "basics"
  | "story"
  | "family"
  | "beyond"
  | "photos";

interface BiodataContextValue {
  data: PersonalBiodataConfig;
  computedAge: number | null;
  formattedDob: string | null;
  isDraftMode: boolean;
  setIsDraftMode: (draft: boolean) => void;
  isEditorOpen: boolean;
  openEditor: (tab?: EditorTab) => void;
  closeEditor: () => void;
  activeEditorTab: EditorTab;
  setActiveEditorTab: (tab: EditorTab) => void;
  updatePersonalDetail: (
    field:
      | "dateOfBirth"
      | "height"
      | "hometown"
      | "currentLocation"
      | "nationality"
      | "maritalStatus",
    value: string | null,
  ) => void;
  updateAdditionalLanguages: (languages: string[]) => void;
  updateIntroPrompt: (id: string, content: string | null) => void;
  updateFamilyField: (
    field:
      | "fatherName"
      | "motherName"
      | "familyLocation"
      | "siblings"
      | "familyBackground",
    value: string | null,
  ) => void;
  updateBeyondItem: (
    id: string,
    updates: {
      title?: string;
      caption?: string | null;
      confirmed?: boolean;
      category?: BeyondCategory;
    },
  ) => void;
  updateLocalImage: (
    target: "heroPortrait" | "introPortrait",
    dataUrl: string,
  ) => void;
  resetDraft: () => void;
  hasLocalEdits: boolean;
  draftVersion: number;
}

const STORAGE_KEY = "praveen_biodata_private_draft_v1";

interface DraftStoreState {
  data: PersonalBiodataConfig;
  hasLocalEdits: boolean;
  draftVersion: number;
}

const SERVER_SNAPSHOT: DraftStoreState = {
  data: initialPersonalBiodata,
  hasLocalEdits: false,
  draftVersion: 0,
};

let cachedClientSnapshot: DraftStoreState | null = null;
const listeners = new Set<() => void>();

const LEGACY_BEYOND_SUBTITLE =
  "User-editable categories reserved for real personal photographs and confirmed interests.";
const UPDATED_BEYOND_SUBTITLE =
  "Life outside of work — user-editable categories for personal interests, reflections, and favorite moments.";

function migrateStoredBiodata(
  parsed: PersonalBiodataConfig,
): PersonalBiodataConfig {
  const beyondSubtitle =
    parsed.beyondWork?.subtitle === LEGACY_BEYOND_SUBTITLE
      ? UPDATED_BEYOND_SUBTITLE
      : (parsed.beyondWork?.subtitle ?? UPDATED_BEYOND_SUBTITLE);

  return {
    ...parsed,
    beyondWork: {
      ...initialPersonalBiodata.beyondWork,
      ...parsed.beyondWork,
      subtitle: beyondSubtitle,
      items:
        parsed.beyondWork?.items?.map((item) => ({
          ...item,
          confirmed: Boolean(item.confirmed || (item.caption && item.caption.trim())),
        })) ?? initialPersonalBiodata.beyondWork.items,
    },
  };
}

function readInitialClientSnapshot(): DraftStoreState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw) as PersonalBiodataConfig;
      if (parsed && parsed.personalDetails && parsed.hero) {
        return {
          data: migrateStoredBiodata(parsed),
          hasLocalEdits: true,
          draftVersion: 1,
        };
      }
    }
  } catch {
    // Ignore malformed localStorage entries
  }
  return SERVER_SNAPSHOT;
}

function getDraftSnapshot(): DraftStoreState {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = readInitialClientSnapshot();
  }
  return cachedClientSnapshot;
}

function getServerDraftSnapshot(): DraftStoreState {
  return SERVER_SNAPSHOT;
}

function subscribeDraftStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function writeDraftStore(nextData: PersonalBiodataConfig) {
  const prevVersion = cachedClientSnapshot?.draftVersion ?? 0;
  cachedClientSnapshot = {
    data: nextData,
    hasLocalEdits: true,
    draftVersion: prevVersion + 1,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
  } catch {
    // LocalStorage quota exceeded; retain in-memory snapshot
  }
  listeners.forEach((listener) => listener());
}

function clearDraftStore() {
  const prevVersion = cachedClientSnapshot?.draftVersion ?? 0;
  cachedClientSnapshot = {
    data: initialPersonalBiodata,
    hasLocalEdits: false,
    draftVersion: prevVersion + 1,
  };
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
  listeners.forEach((listener) => listener());
}

const emptySubscribe = () => () => {};

function getClientTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const BiodataContext = createContext<BiodataContextValue | null>(null);

function normalizeNullableString(value: string | null): string | null {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function BiodataProvider({ children }: { children: React.ReactNode }) {
  const draftState = useSyncExternalStore(
    subscribeDraftStore,
    getDraftSnapshot,
    getServerDraftSnapshot,
  );
  const todayIso = useSyncExternalStore(
    emptySubscribe,
    getClientTodayIso,
    () => "",
  );

  const [isDraftMode, setIsDraftMode] = useState<boolean>(true);
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [activeEditorTab, setActiveEditorTab] = useState<EditorTab>("basics");

  const { data, hasLocalEdits, draftVersion } = draftState;

  const openEditor = useCallback((tab: EditorTab = "basics") => {
    setActiveEditorTab(tab);
    setIsEditorOpen(true);
  }, []);

  const closeEditor = useCallback(() => {
    setIsEditorOpen(false);
  }, []);

  const updatePersonalDetail = useCallback(
    (
      field:
        | "dateOfBirth"
        | "height"
        | "hometown"
        | "currentLocation"
        | "nationality"
        | "maritalStatus",
      rawValue: string | null,
    ) => {
      const cleanValue = normalizeNullableString(rawValue);
      const isBaseVerified =
        field === "hometown" || field === "currentLocation";

      const current = getDraftSnapshot().data;
      writeDraftStore({
        ...current,
        personalDetails: {
          ...current.personalDetails,
          [field]: {
            ...current.personalDetails[field],
            value: cleanValue,
            verified: cleanValue !== null || isBaseVerified,
          },
        },
      });
    },
    [],
  );

  const updateAdditionalLanguages = useCallback((languages: string[]) => {
    const cleaned = languages.map((l) => l.trim()).filter(Boolean);
    const current = getDraftSnapshot().data;
    writeDraftStore({
      ...current,
      personalDetails: {
        ...current.personalDetails,
        languagesKnown: {
          ...current.personalDetails.languagesKnown,
          additionalLanguages: cleaned,
        },
      },
    });
  }, []);

  const updateIntroPrompt = useCallback(
    (id: string, rawContent: string | null) => {
      const cleanContent = normalizeNullableString(rawContent);
      const current = getDraftSnapshot().data;
      writeDraftStore({
        ...current,
        introduction: {
          ...current.introduction,
          storyPrompts: current.introduction.storyPrompts.map((item) =>
            item.id === id
              ? {
                  ...item,
                  content: cleanContent,
                  confirmed: cleanContent !== null,
                }
              : item,
          ),
        },
      });
    },
    [],
  );

  const updateFamilyField = useCallback(
    (
      field:
        | "fatherName"
        | "motherName"
        | "familyLocation"
        | "siblings"
        | "familyBackground",
      rawValue: string | null,
    ) => {
      const cleanValue = normalizeNullableString(rawValue);
      const current = getDraftSnapshot().data;
      writeDraftStore({
        ...current,
        family: {
          ...current.family,
          [field]: {
            ...current.family[field],
            value: cleanValue,
            verified: cleanValue !== null,
          },
        },
      });
    },
    [],
  );

  const updateBeyondItem = useCallback(
    (
      id: string,
      updates: {
        title?: string;
        caption?: string | null;
        confirmed?: boolean;
        category?: BeyondCategory;
      },
    ) => {
      const current = getDraftSnapshot().data;
      writeDraftStore({
        ...current,
        beyondWork: {
          ...current.beyondWork,
          items: current.beyondWork.items.map((item) => {
            if (item.id !== id) return item;
            const nextCaption =
              updates.caption !== undefined
                ? normalizeNullableString(updates.caption)
                : item.caption;
            return {
              ...item,
              ...updates,
              caption: nextCaption,
              confirmed:
                updates.confirmed !== undefined
                  ? updates.confirmed
                  : nextCaption !== null ||
                    (updates.caption === undefined && item.confirmed),
            };
          }),
        },
      });
    },
    [],
  );

  const updateLocalImage = useCallback(
    (target: "heroPortrait" | "introPortrait", dataUrl: string) => {
      const current = getDraftSnapshot().data;
      if (target === "heroPortrait") {
        writeDraftStore({
          ...current,
          hero: {
            ...current.hero,
            portraitSrc: dataUrl,
            portraitIsPlaceholder: false,
            portraitAlt: "Portrait photograph of Praveen Kumar Kuntolla",
          },
        });
        return;
      }

      writeDraftStore({
        ...current,
        introduction: {
          ...current.introduction,
          portraitSrc: dataUrl,
          portraitIsPlaceholder: false,
          portraitAlt: "Personal photograph of Praveen Kumar Kuntolla",
        },
      });
    },
    [],
  );

  const resetDraft = useCallback(() => {
    clearDraftStore();
  }, []);

  const computedAge = useMemo(() => {
    if (!todayIso) return null;
    const [y, m, d] = todayIso.split("-").map(Number);
    return calculateAge(
      data.personalDetails.dateOfBirth.value,
      new Date(y, m - 1, d),
    );
  }, [data.personalDetails.dateOfBirth.value, todayIso]);

  const formattedDob = useMemo(() => {
    return formatDateOfBirth(data.personalDetails.dateOfBirth.value);
  }, [data.personalDetails.dateOfBirth.value]);

  const value = useMemo<BiodataContextValue>(
    () => ({
      data,
      computedAge,
      formattedDob,
      isDraftMode,
      setIsDraftMode,
      isEditorOpen,
      openEditor,
      closeEditor,
      activeEditorTab,
      setActiveEditorTab,
      updatePersonalDetail,
      updateAdditionalLanguages,
      updateIntroPrompt,
      updateFamilyField,
      updateBeyondItem,
      updateLocalImage,
      resetDraft,
      hasLocalEdits,
      draftVersion,
    }),
    [
      data,
      computedAge,
      formattedDob,
      isDraftMode,
      isEditorOpen,
      openEditor,
      closeEditor,
      activeEditorTab,
      updatePersonalDetail,
      updateAdditionalLanguages,
      updateIntroPrompt,
      updateFamilyField,
      updateBeyondItem,
      updateLocalImage,
      resetDraft,
      hasLocalEdits,
      draftVersion,
    ],
  );

  return (
    <MotionConfig reducedMotion="user">
      <BiodataContext.Provider value={value}>
        {children}
      </BiodataContext.Provider>
    </MotionConfig>
  );
}

export function useBiodata() {
  const ctx = useContext(BiodataContext);
  if (!ctx) {
    throw new Error("useBiodata must be used within a BiodataProvider");
  }
  return ctx;
}

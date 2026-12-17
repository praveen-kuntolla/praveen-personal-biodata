"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "motion/react";
import {
  calculateAge,
  formatDateOfBirth,
  PersonalBiodataConfig,
} from "@/data/personal-data";

export type BiodataViewMode = "public" | "preview";

interface BiodataContextValue {
  data: PersonalBiodataConfig;
  viewMode: BiodataViewMode;
  computedAge: number | null;
  formattedDob: string | null;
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

export function BiodataProvider({
  initialData,
  viewMode = "public",
  children,
}: {
  initialData: PersonalBiodataConfig;
  viewMode?: BiodataViewMode;
  children: React.ReactNode;
}) {
  const todayIso = useSyncExternalStore(
    emptySubscribe,
    getClientTodayIso,
    () => "",
  );

  const computedAge = useMemo(() => {
    if (!todayIso) return null;
    const [y, m, d] = todayIso.split("-").map(Number);
    return calculateAge(
      initialData.personalDetails.dateOfBirth.value,
      new Date(y, m - 1, d),
    );
  }, [initialData.personalDetails.dateOfBirth.value, todayIso]);

  const formattedDob = useMemo(() => {
    return formatDateOfBirth(initialData.personalDetails.dateOfBirth.value);
  }, [initialData.personalDetails.dateOfBirth.value]);

  const value = useMemo<BiodataContextValue>(
    () => ({
      data: initialData,
      viewMode,
      computedAge,
      formattedDob,
    }),
    [initialData, viewMode, computedAge, formattedDob],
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

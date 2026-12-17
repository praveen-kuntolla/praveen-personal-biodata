"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Eye, Globe, LogOut, Send } from "lucide-react";
import { PersonalBiodataConfig } from "@/data/personal-data";
import { BiodataProvider, BiodataViewMode } from "@/context/BiodataContext";
import { FloatingNavigation } from "@/components/sections/FloatingNavigation";
import { HeroSection } from "@/components/sections/HeroSection";
import { PersonalIntroduction } from "@/components/sections/PersonalIntroduction";
import { PersonalDetails } from "@/components/sections/PersonalDetails";
import { EducationSection } from "@/components/sections/EducationSection";
import { CurrentExperience } from "@/components/sections/CurrentExperience";
import { FamilySection } from "@/components/sections/FamilySection";
import { PersonalGallery } from "@/components/sections/PersonalGallery";
import { ClosingSection } from "@/components/sections/ClosingSection";

function PreviewModeBar({
  hasUnpublishedChanges,
}: {
  hasUnpublishedChanges: boolean;
}) {
  const router = useRouter();
  const [publishing, setPublishing] = useState(false);
  const [publishedOk, setPublishedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePublish = async () => {
    setPublishing(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/publish", { method: "POST" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || "Failed to publish.");
      }
      setPublishedOk(true);
      router.refresh();
      setTimeout(() => setPublishedOk(false), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to publish.");
    } finally {
      setPublishing(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div
      role="region"
      aria-label="Draft preview controls"
      className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:px-6"
    >
      <div className="apple-glass-menu flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs sm:rounded-full sm:px-5">
        <div className="flex items-center gap-2">
          <Eye className="h-3.5 w-3.5 text-[#0071E3]" aria-hidden="true" />
          <span className="font-medium text-[#111111]">
            {publishedOk
              ? "Published to Live Site"
              : hasUnpublishedChanges
                ? "Previewing Unpublished Draft"
                : "Preview Matches Live Site"}
          </span>
          {errorMsg ? (
            <span className="text-[#FF3040]">{errorMsg}</span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href="/admin"
            prefetch={false}
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 font-medium text-[#111111] transition hover:border-[#0071E3]/40 hover:text-[#0071E3]"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>Editor</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 font-medium text-[#6E6E73] transition hover:text-[#111111]"
          >
            <Globe className="h-3 w-3" aria-hidden="true" />
            <span>Live Site</span>
          </Link>

          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-3.5 py-1.5 font-medium text-white transition hover:bg-[#0062c4] disabled:opacity-50"
          >
            {publishedOk ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Published</span>
              </>
            ) : (
              <>
                <Send className="h-3 w-3" aria-hidden="true" />
                <span>{publishing ? "Publishing..." : "Publish"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1.5 font-medium text-[#6E6E73] transition hover:text-[#111111]"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function BiodataExperience({
  initialData,
  viewMode = "public",
  hasUnpublishedChanges = false,
}: {
  initialData: PersonalBiodataConfig;
  viewMode?: BiodataViewMode;
  hasUnpublishedChanges?: boolean;
}) {
  return (
    <BiodataProvider initialData={initialData} viewMode={viewMode}>
      <div className="relative min-h-screen bg-[#F8F9FB] text-[#111111]">
        <FloatingNavigation />
        <main id="main-content">
          <HeroSection />
          <PersonalIntroduction />
          <PersonalDetails />
          <EducationSection />
          <CurrentExperience />
          <FamilySection />
          <PersonalGallery />
        </main>
        <ClosingSection />
        {viewMode === "preview" ? (
          <PreviewModeBar hasUnpublishedChanges={hasUnpublishedChanges} />
        ) : null}
      </div>
    </BiodataProvider>
  );
}

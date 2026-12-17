"use client";

import React from "react";
import { BiodataProvider, useBiodata } from "@/context/BiodataContext";
import { FloatingNavigation } from "@/components/sections/FloatingNavigation";
import { HeroSection } from "@/components/sections/HeroSection";
import { PersonalIntroduction } from "@/components/sections/PersonalIntroduction";
import { PersonalDetails } from "@/components/sections/PersonalDetails";
import { EducationSection } from "@/components/sections/EducationSection";
import { CurrentExperience } from "@/components/sections/CurrentExperience";
import { FamilySection } from "@/components/sections/FamilySection";
import { PersonalGallery } from "@/components/sections/PersonalGallery";
import { ClosingSection } from "@/components/sections/ClosingSection";
import { PrivatePreviewDrawer } from "@/components/sections/PrivatePreviewDrawer";

function PrivatePreviewWatermark() {
  const { data, isDraftMode, openEditor } = useBiodata();
  if (!data.privacy.privatePreviewMode || !isDraftMode) return null;

  return (
    <div className="fixed bottom-4 right-4 z-30 hidden sm:block">
      <button
        type="button"
        onClick={() => openEditor("basics")}
        className="apple-glass-nav inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#6E6E73] transition hover:text-[#111111]"
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-gradient-to-r from-[#0071E3] via-[#8B5CF6] to-[#EC4899]"
        />
        <span>{data.privacy.previewBannerLabel}</span>
      </button>
    </div>
  );
}

export function BiodataExperience() {
  return (
    <BiodataProvider>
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
        <PrivatePreviewWatermark />
        <PrivatePreviewDrawer />
      </div>
    </BiodataProvider>
  );
}

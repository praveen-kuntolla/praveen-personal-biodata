"use client";

import React from "react";
import {
  Calendar,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Home,
  Languages,
  Ruler,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FieldStatusBadge } from "@/components/ui/FieldStatusBadge";

interface DetailCardConfig {
  key: string;
  label: string;
  value: string | null;
  placeholder: string;
  verified: boolean;
  icon: LucideIcon;
  editable?: boolean;
  spanWide?: boolean;
}

export function PersonalDetails() {
  const { data, computedAge, formattedDob, isDraftMode, openEditor } =
    useBiodata();
  const { personalDetails } = data;

  const allLanguages = [
    ...personalDetails.languagesKnown.verifiedLanguages,
    ...personalDetails.languagesKnown.additionalLanguages,
  ];
  const languagesValue = allLanguages.join(", ");

  const secondaryCards: DetailCardConfig[] = [
    {
      key: "fullName",
      label: personalDetails.fullName.label,
      value: personalDetails.fullName.value,
      placeholder: personalDetails.fullName.placeholder,
      verified: personalDetails.fullName.verified,
      icon: User,
      editable: false,
    },
    {
      key: "height",
      label: personalDetails.height.label,
      value: personalDetails.height.value,
      placeholder: personalDetails.height.placeholder,
      verified: personalDetails.height.verified,
      icon: Ruler,
      editable: true,
    },
    {
      key: "hometown",
      label: personalDetails.hometown.label,
      value: personalDetails.hometown.value,
      placeholder: personalDetails.hometown.placeholder,
      verified: personalDetails.hometown.verified,
      icon: Home,
      editable: true,
    },
    {
      key: "currentLocation",
      label: personalDetails.currentLocation.label,
      value: personalDetails.currentLocation.value,
      placeholder: personalDetails.currentLocation.placeholder,
      verified: personalDetails.currentLocation.verified,
      icon: Compass,
      editable: true,
    },
    {
      key: "nationality",
      label: personalDetails.nationality.label,
      value: personalDetails.nationality.value,
      placeholder: personalDetails.nationality.placeholder,
      verified: personalDetails.nationality.verified,
      icon: Globe2,
      editable: true,
    },
    {
      key: "maritalStatus",
      label: personalDetails.maritalStatus.label,
      value: personalDetails.maritalStatus.value,
      placeholder: personalDetails.maritalStatus.placeholder,
      verified: personalDetails.maritalStatus.verified,
      icon: HeartHandshake,
      editable: true,
    },
    {
      key: "languages",
      label: "Languages Known",
      value: languagesValue,
      placeholder: personalDetails.languagesKnown.placeholder,
      verified: true,
      icon: Languages,
      editable: true,
    },
    {
      key: "education",
      label: personalDetails.educationSummary.label,
      value: personalDetails.educationSummary.value,
      placeholder: personalDetails.educationSummary.placeholder,
      verified: personalDetails.educationSummary.verified,
      icon: GraduationCap,
      editable: false,
      spanWide: true,
    },
  ];

  const dobVerified = Boolean(
    personalDetails.dateOfBirth.verified && formattedDob,
  );

  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      className="scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div id="details-heading">
          <SectionHeading
            eyebrow="Personal Details"
            title={personalDetails.heading}
            subtitle={personalDetails.subtitle}
          />
        </div>

        {/* Prominent Date of Birth & Dynamic Current Age Highlight Duo */}
        <div className="mt-10 grid gap-4 sm:mt-12 sm:gap-5 md:grid-cols-2">
          {/* Date of Birth Feature Card */}
          <RevealBlock delay={0.05}>
            <div className="apple-card group relative overflow-clip rounded-[2rem] p-[clamp(1.25rem,3vw,2.25rem)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-gradient-to-br from-[#0071E3]/[0.12] via-[#8B5CF6]/[0.08] to-transparent blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />
              <div className="relative flex items-start justify-between gap-2.5 sm:gap-3">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0071E3]/[0.09] text-[#0071E3] sm:h-11 sm:w-11">
                    <Calendar className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] sm:text-xs sm:tracking-[0.18em]">
                      Date of Birth
                    </p>
                    <p className="mt-0.5 text-xs text-[#6E6E73]">
                      Editable milestone
                    </p>
                  </div>
                </div>
                <FieldStatusBadge
                  verified={dobVerified}
                  isDraftMode={isDraftMode}
                  onEdit={() => openEditor("basics")}
                  label={dobVerified ? "Verified" : "Add Date"}
                />
              </div>

              <div className="relative mt-6 sm:mt-7">
                {dobVerified && formattedDob ? (
                  <p className="font-display text-[clamp(1.35rem,2.5vw,1.875rem)] font-semibold tracking-[-0.025em]">
                    <span className="gradient-hover-on-group inline-block">
                      {formattedDob}
                    </span>
                  </p>
                ) : (
                  <p className="font-display text-[clamp(1.15rem,2vw,1.5rem)] font-medium tracking-[-0.015em] text-[#6E6E73]">
                    {personalDetails.dateOfBirth.placeholder}
                  </p>
                )}
                <p className="mt-2 text-sm text-[#6E6E73]">
                  {dobVerified
                    ? "Verified in personal configuration."
                    : "Enter a verified date of birth to display it here and calculate current age automatically."}
                </p>
              </div>
            </div>
          </RevealBlock>

          {/* Dynamic Current Age Feature Card */}
          <RevealBlock delay={0.12}>
            <div className="apple-card group relative overflow-clip rounded-[2rem] p-[clamp(1.25rem,3vw,2.25rem)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-gradient-to-br from-[#8B5CF6]/[0.14] via-[#EC4899]/[0.1] to-transparent blur-2xl"
              />
              <div className="relative flex items-start justify-between gap-2.5 sm:gap-3">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#8B5CF6]/[0.1] text-[#8B5CF6] sm:h-11 sm:w-11">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] sm:text-xs sm:tracking-[0.18em]">
                      Current Age
                    </p>
                    <p className="mt-0.5 text-xs text-[#6E6E73]">
                      Calculated from Date of Birth
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
                  Auto-Updated
                </span>
              </div>

              <div className="relative mt-6 sm:mt-7">
                {computedAge !== null ? (
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-[-0.03em]">
                      <span className="gradient-hover-on-group inline-block">
                        {computedAge} Years
                      </span>
                    </span>
                  </div>
                ) : (
                  <p className="font-display text-[clamp(1.15rem,2vw,1.5rem)] font-medium tracking-[-0.015em] text-[#6E6E73]">
                    Awaiting Date of Birth
                  </p>
                )}
                <p className="mt-2 text-sm text-[#6E6E73]">
                  {computedAge !== null
                    ? "Automatically computed against today's date."
                    : "Age is never guessed — it updates automatically as soon as a verified date of birth is supplied."}
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>

        {/* Bento grid of remaining personal details */}
        <div className="mt-4 grid gap-4 sm:mt-5 sm:grid-cols-2 lg:grid-cols-3">
          {secondaryCards.map((card, index) => {
            const Icon = card.icon;
            const hasValue = Boolean(card.value && card.value.trim().length > 0);

            return (
              <RevealBlock
                key={card.key}
                delay={0.05 + index * 0.04}
                className={card.spanWide ? "sm:col-span-2 lg:col-span-2" : ""}
              >
                <div className="apple-card group flex h-full flex-col justify-between rounded-[1.5rem] p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F9FB] text-[#111111] transition-colors duration-300 group-hover:bg-[#0071E3]/[0.08] group-hover:text-[#0071E3]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] sm:text-xs sm:tracking-[0.16em]">
                        {card.label}
                      </span>
                    </div>

                    <FieldStatusBadge
                      verified={card.verified}
                      isDraftMode={isDraftMode}
                      onEdit={
                        card.editable ? () => openEditor("basics") : undefined
                      }
                    />
                  </div>

                  <div className="mt-5">
                    {hasValue ? (
                      <p className="font-display text-lg font-medium tracking-[-0.015em] sm:text-[1.18rem]">
                        <span className="gradient-hover-on-group inline-block">
                          {card.value}
                        </span>
                      </p>
                    ) : (
                      <p className="text-sm font-medium text-[#6E6E73]">
                        {card.placeholder}
                      </p>
                    )}

                    {card.key === "languages" &&
                    personalDetails.languagesKnown.additionalLanguages.length ===
                      0 ? (
                      <p className="mt-1.5 text-xs text-[#6E6E73]">
                        English verified · Additional spoken languages editable
                      </p>
                    ) : null}
                  </div>
                </div>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { Heart, Home, Users } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FieldStatusBadge } from "@/components/ui/FieldStatusBadge";

export function FamilySection() {
  const { data, isDraftMode, openEditor } = useBiodata();
  const { family } = data;

  const primaryMembers = [
    {
      key: "fatherName",
      field: family.fatherName,
      icon: Users,
    },
    {
      key: "motherName",
      field: family.motherName,
      icon: Users,
    },
    {
      key: "familyLocation",
      field: family.familyLocation,
      icon: Home,
    },
    {
      key: "siblings",
      field: family.siblings,
      icon: Heart,
    },
  ];

  const bgVerified = Boolean(
    family.familyBackground.verified && family.familyBackground.value,
  );

  return (
    <section
      id="family"
      aria-labelledby="family-heading"
      className="scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div id="family-heading">
          <SectionHeading
            eyebrow="Roots & Family"
            title={family.heading}
            subtitle={family.subtitle}
          />
        </div>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2">
          {primaryMembers.map(({ key, field, icon: Icon }, index) => {
            const hasValue = Boolean(field.verified && field.value);

            return (
              <RevealBlock key={key} delay={0.05 + index * 0.05}>
                <div className="apple-card group flex h-full flex-col justify-between rounded-[1.5rem] p-5 sm:p-6 lg:p-7">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F9FB] text-[#111111] transition-colors duration-300 group-hover:bg-[#8B5CF6]/[0.1] group-hover:text-[#8B5CF6]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] sm:text-xs sm:tracking-[0.16em]">
                        {field.label}
                      </span>
                    </div>

                    <FieldStatusBadge
                      verified={hasValue}
                      isDraftMode={isDraftMode}
                      onEdit={() => openEditor("family")}
                    />
                  </div>

                  <div className="mt-5 sm:mt-6">
                    {hasValue ? (
                      <p className="font-display text-lg font-medium tracking-[-0.015em] sm:text-xl">
                        <span className="gradient-hover-on-group inline-block">
                          {field.value}
                        </span>
                      </p>
                    ) : (
                      <p className="text-sm font-medium text-[#6E6E73]">
                        {field.placeholder}
                      </p>
                    )}
                  </div>
                </div>
              </RevealBlock>
            );
          })}
        </div>

        {/* Full-width Family Background editorial card */}
        <RevealBlock delay={0.22} className="mt-4">
          <div className="apple-card group rounded-[1.75rem] p-5 sm:p-7 lg:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EC4899]/[0.08] text-[#EC4899]">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6E6E73] sm:text-xs sm:tracking-[0.18em]">
                  {family.familyBackground.label}
                </h3>
              </div>

              <FieldStatusBadge
                verified={bgVerified}
                isDraftMode={isDraftMode}
                onEdit={() => openEditor("family")}
                label={bgVerified ? "Verified" : "Add Family Note"}
              />
            </div>

            <div className="mt-5">
              {bgVerified ? (
                <p className="max-w-3xl text-[15px] leading-[1.85] text-[#111111]/90 sm:text-base lg:text-lg">
                  {family.familyBackground.value}
                </p>
              ) : (
                <p className="max-w-3xl rounded-2xl border border-dashed border-black/[0.08] bg-[#F8F9FB]/80 px-4 py-3.5 text-sm leading-relaxed text-[#6E6E73] sm:px-5 sm:py-4 sm:text-base">
                  {family.familyBackground.placeholder}
                </p>
              )}
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CurrentExperience() {
  const { data } = useBiodata();
  const { currentWork } = data;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div id="work-heading">
          <SectionHeading
            eyebrow={currentWork.subtitle}
            title={currentWork.heading}
          />
        </div>

        <RevealBlock delay={0.08} className="mt-10 sm:mt-12">
          <article className="apple-card group relative overflow-clip rounded-[2rem] p-6 sm:p-9 lg:p-12">
            {/* Subtle ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-gradient-to-tr from-[#0071E3]/[0.1] via-[#8B5CF6]/[0.08] to-[#EC4899]/[0.08] blur-3xl"
            />

            <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between lg:gap-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-[#F8F9FB] px-3.5 py-1.5 text-xs font-medium text-[#6E6E73]">
                  <Briefcase
                    className="h-3.5 w-3.5 text-[#0071E3]"
                    aria-hidden="true"
                  />
                  <span>Current Role</span>
                </div>

                <h3 className="mt-5 font-display text-[clamp(1.35rem,2.8vw,2.1rem)] font-semibold leading-snug tracking-[-0.025em]">
                  <span className="gradient-hover-on-group inline-block">
                    {currentWork.role}
                  </span>
                </h3>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#6E6E73] sm:text-base">
                  <span className="inline-flex items-center gap-1.5 text-[#111111]">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[#8B5CF6]"
                      aria-hidden="true"
                    />
                    <span>
                      {currentWork.company}, {currentWork.location}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className="hidden h-1 w-1 rounded-full bg-[#6E6E73]/40 sm:inline-block"
                  />

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar
                      className="h-4 w-4 shrink-0 text-[#0071E3]"
                      aria-hidden="true"
                    />
                    <span>{currentWork.period}</span>
                  </span>
                </div>

                <p className="mt-5 max-w-xl text-[15px] leading-[1.8] text-[#6E6E73] sm:mt-6 sm:text-lg">
                  {currentWork.description}
                </p>
              </div>

              {/* Minimal visual craft accent card */}
              <div className="relative shrink-0 rounded-[1.5rem] border border-black/[0.05] bg-[#F8F9FB]/90 p-5 sm:p-6 md:w-[240px] lg:min-w-[240px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">
                  Creative Focus
                </p>
                <p className="mt-3 font-editorial text-lg font-medium text-[#111111]">
                  Visual Design &amp; Digital Storytelling
                </p>
                <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.05]">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#0071E3] via-[#8B5CF6] to-[#EC4899]" />
                </div>
                <p className="mt-3 text-xs text-[#6E6E73]">
                  Based in {currentWork.location}
                </p>
              </div>
            </div>
          </article>
        </RevealBlock>
      </div>
    </section>
  );
}

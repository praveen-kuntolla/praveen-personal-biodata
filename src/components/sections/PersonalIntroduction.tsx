"use client";

import React from "react";
import { PencilLine } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MediaFrame } from "@/components/ui/MediaFrame";

export function PersonalIntroduction() {
  const { data, isDraftMode, openEditor } = useBiodata();
  const { introduction } = data;

  return (
    <section
      id="introduction"
      aria-labelledby="intro-heading"
      className="relative scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-start gap-10 md:grid-cols-12 md:gap-8 lg:gap-16">
          {/* Portrait side */}
          <RevealBlock className="mx-auto w-full max-w-[360px] sm:max-w-[420px] md:sticky md:top-24 md:col-span-5 md:max-w-none lg:top-28">
            <MediaFrame
              src={introduction.portraitSrc}
              alt={introduction.portraitAlt}
              isPlaceholder={introduction.portraitIsPlaceholder}
              suggestedFile={introduction.suggestedPortraitFile}
              aspectClassName="aspect-[4/5]"
              objectPositionClassName="object-[50%_20%]"
              sizes="(max-width: 767px) 88vw, (max-width: 1024px) 38vw, 40vw"
              showEditButton={isDraftMode}
              onReplaceClick={() => openEditor("photos")}
            />
          </RevealBlock>

          {/* Editorial narrative side */}
          <div className="md:col-span-7">
            <div id="intro-heading">
              <SectionHeading
                eyebrow={introduction.eyebrow}
                title={introduction.heading}
              />
            </div>

            {/* Verified factual introduction */}
            <RevealBlock delay={0.08} className="mt-7 sm:mt-8">
              <div className="apple-card rounded-[1.75rem] p-[clamp(1.35rem,3vw,2.25rem)]">
                <p className="text-[15px] leading-[1.82] text-[#111111] sm:text-base lg:text-[1.125rem] lg:leading-[1.85]">
                  {introduction.verifiedOpening}
                </p>
              </div>
            </RevealBlock>

            {/* Editable personal story placeholders (no invented traits) */}
            <div className="mt-5 grid gap-4 sm:mt-6">
              {introduction.storyPrompts.map((item, idx) => {
                const hasContent = Boolean(item.content && item.confirmed);

                return (
                  <RevealBlock key={item.id} delay={0.14 + idx * 0.06}>
                    <article className="apple-card group rounded-[1.5rem] p-5 sm:p-6 lg:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold tracking-[-0.015em]">
                          <span className="gradient-hover-on-group inline-block">
                            {item.title}
                          </span>
                        </h3>

                        {isDraftMode ? (
                          <button
                            type="button"
                            onClick={() => openEditor("story")}
                            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#F8F9FB] px-3 py-1 text-xs font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:text-[#0071E3]"
                          >
                            <PencilLine className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {hasContent ? "Edit Note" : "Add Personal Note"}
                            </span>
                          </button>
                        ) : !hasContent ? (
                          <span className="rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
                            Editable Note
                          </span>
                        ) : null}
                      </div>

                      {hasContent ? (
                        <p className="mt-3 text-[15px] leading-relaxed text-[#111111]/85 sm:text-base">
                          {item.content}
                        </p>
                      ) : (
                        <p className="mt-3 rounded-xl border border-dashed border-black/[0.09] bg-[#F8F9FB]/80 px-4 py-3 text-sm leading-relaxed text-[#6E6E73]">
                          {item.prompt}
                        </p>
                      )}
                    </article>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

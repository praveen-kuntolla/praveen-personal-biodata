"use client";

import React from "react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MediaFrame } from "@/components/ui/MediaFrame";

export function PersonalIntroduction() {
  const { data } = useBiodata();
  const { introduction } = data;

  const populatedStories = introduction.storyPrompts.filter((item) =>
    Boolean(item.content && item.content.trim()),
  );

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
              aspectClassName="aspect-[4/5]"
              objectPositionClassName="object-[50%_20%]"
              sizes="(max-width: 767px) 88vw, (max-width: 1024px) 38vw, 40vw"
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

            {/* Populated personal reflections */}
            {populatedStories.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:mt-6">
                {populatedStories.map((item, idx) => (
                  <RevealBlock key={item.id} delay={0.14 + idx * 0.06}>
                    <article className="apple-card group rounded-[1.5rem] p-5 sm:p-6 lg:p-7">
                      <h3 className="font-display text-lg font-semibold tracking-[-0.015em]">
                        <span className="gradient-hover-on-group inline-block">
                          {item.title}
                        </span>
                      </h3>
                      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#111111]/85 sm:text-base">
                        {item.content}
                      </p>
                    </article>
                  </RevealBlock>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, CalendarCheck2, GraduationCap } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

export function EducationSection() {
  const { data } = useBiodata();
  const { education } = data;
  const prefersReducedMotion = useReducedMotion();

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (!timelineRef.current || !progressLineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressLineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "power2.out",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.7,
          },
        },
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div id="education-heading">
          <SectionHeading
            eyebrow={education.subtitle}
            title={education.heading}
          />
        </div>

        <div ref={timelineRef} className="relative mt-10 pl-7 sm:mt-12 sm:pl-12">
          {/* Refined timeline track (centered cleanly at 12px on mobile, 16px on sm+) */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-[11px] top-3 w-[2px] rounded-full bg-black/[0.06] sm:left-[15px]"
          />
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute bottom-3 left-[11px] top-3 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#0071E3] via-[#8B5CF6] to-[#EC4899] sm:left-[15px]"
          />

          <RevealBlock>
            <article className="apple-card group relative rounded-[2rem] p-5 sm:p-8 lg:p-10">
              {/* Timeline node aligned cleanly on track center */}
              <span
                aria-hidden="true"
                className="absolute -left-[24px] top-8 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-[#0071E3] shadow-[0_0_0_4px_rgba(0,113,227,0.14)] sm:-left-[40px] sm:top-10"
              />

              <div className="flex flex-col gap-5 sm:gap-6 md:flex-row md:items-start md:justify-between">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#0071E3]/[0.08] px-3.5 py-1 text-xs font-medium text-[#0071E3]">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undergraduate Degree</span>
                  </div>

                  <h3 className="mt-4 font-display text-[clamp(1.25rem,2.6vw,1.875rem)] font-semibold leading-snug tracking-[-0.025em] sm:mt-5">
                    <span className="gradient-hover-on-group inline-block">
                      {education.degree} — {education.specialization}
                    </span>
                  </h3>

                  <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#6E6E73] sm:mt-4 sm:text-base">
                    <span className="inline-flex items-center gap-2">
                      <BookOpen
                        className="h-4 w-4 shrink-0 text-[#8B5CF6]"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#111111]">
                        {education.university}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl border border-black/[0.06] bg-[#F8F9FB] px-4 py-2.5 text-xs font-medium text-[#111111] sm:py-3 sm:text-sm">
                  <CalendarCheck2
                    className="h-4 w-4 text-[#0071E3]"
                    aria-hidden="true"
                  />
                  <span>Graduated: {education.graduationYear}</span>
                </div>
              </div>
            </article>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}

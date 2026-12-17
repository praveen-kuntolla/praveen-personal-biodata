"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { RevealBlock } from "@/components/ui/RevealBlock";

export function ClosingSection() {
  const { data } = useBiodata();
  const { closing } = data;

  return (
    <footer
      id="closing"
      aria-labelledby="closing-heading"
      className="relative overflow-clip px-[var(--section-px)] pb-[clamp(4.5rem,8vw,7rem)] pt-[clamp(4.5rem,8vw,8rem)]"
    >
      {/* Ambient soft gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
      >
        <div className="ambient-orb-secondary absolute bottom-0 left-[12%] h-72 w-72 rounded-full bg-[#0071E3]/[0.08] blur-[110px] sm:h-96 sm:w-96" />
        <div className="ambient-orb-primary absolute bottom-8 right-[14%] h-72 w-72 rounded-full bg-[#EC4899]/[0.08] blur-[120px] sm:h-96 sm:w-96" />
        <div className="ambient-orb-secondary absolute left-[42%] top-12 h-64 w-64 rounded-full bg-[#8B5CF6]/[0.07] blur-[110px]" />
      </div>

      <div className="mx-auto max-w-4xl">
        <RevealBlock className="apple-card rounded-[2.25rem] px-6 py-12 text-center sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-14 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6E6E73]">
            With Warmth &amp; Respect
          </p>

          <h2
            id="closing-heading"
            className="mx-auto mt-5 max-w-2xl font-display text-[clamp(1.85rem,4.5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em]"
          >
            <span className="gradient-hover-text inline-block cursor-default">
              {closing.headline}
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-[clamp(0.975rem,1.6vw,1.125rem)] leading-relaxed text-[#6E6E73] sm:mt-6">
            {closing.supportingText}
          </p>

          <div className="mt-10 flex flex-col items-center gap-5">
            <span className="font-editorial text-sm font-medium tracking-wide text-[#111111]">
              <span className="gradient-hover-text inline-block cursor-default">
                — {closing.signature}
              </span>
            </span>

            <a
              href="#hero"
              className="group inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-[#F8F9FB] px-5 py-2.5 text-xs font-medium text-[#111111] transition hover:-translate-y-0.5 hover:border-[#0071E3]/25 hover:bg-white"
            >
              <ArrowUp
                className="h-3.5 w-3.5 text-[#6E6E73] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:text-[#0071E3]"
                aria-hidden="true"
              />
              <span className="gradient-hover-on-group">Back to Top</span>
            </a>
          </div>
        </RevealBlock>
      </div>
    </footer>
  );
}

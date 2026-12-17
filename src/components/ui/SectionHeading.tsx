"use client";

import React from "react";
import { RevealBlock } from "./RevealBlock";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignment =
    align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl";

  return (
    <RevealBlock className={`${alignment} ${className}`}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#6E6E73]">
          <span className="gradient-hover-muted inline-block cursor-default">
            {eyebrow}
          </span>
        </p>
      ) : null}
      <h2 className="font-display text-[clamp(1.75rem,4.2vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.03em]">
        <span className="gradient-hover-text inline-block cursor-default">
          {title}
        </span>
      </h2>
      {subtitle ? (
        <p className="mt-4 text-[clamp(0.975rem,1.5vw,1.125rem)] leading-relaxed text-[#6E6E73]">
          {subtitle}
        </p>
      ) : null}
    </RevealBlock>
  );
}

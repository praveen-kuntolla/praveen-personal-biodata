"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  Camera,
  Compass,
  PencilLine,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import { BeyondCategory } from "@/data/personal-data";
import { useBiodata } from "@/context/BiodataContext";
import { APPLE_EASE, RevealBlock } from "@/components/ui/RevealBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FavoriteHeartButton } from "@/components/ui/FavoriteHeartButton";

const SPAN_CLASSES: Record<string, string> = {
  featured: "md:col-span-6 lg:col-span-7",
  tall: "md:col-span-6 lg:col-span-5",
  standard: "md:col-span-6 lg:col-span-6",
  wide: "md:col-span-12",
};

const CATEGORY_ICONS: Record<BeyondCategory, LucideIcon> = {
  "Fitness & Lifestyle": Activity,
  Photography: Camera,
  Travel: Compass,
  "Personal Interests": Sparkles,
  "Favorite Moments": Star,
};

const CATEGORY_ACCENTS: Record<
  BeyondCategory,
  { glow: string; iconBg: string; iconText: string }
> = {
  "Fitness & Lifestyle": {
    glow: "from-[#0071E3]/[0.1] via-[#8B5CF6]/[0.06] to-transparent",
    iconBg: "bg-[#0071E3]/[0.09]",
    iconText: "text-[#0071E3]",
  },
  Photography: {
    glow: "from-[#8B5CF6]/[0.11] via-[#0071E3]/[0.06] to-transparent",
    iconBg: "bg-[#8B5CF6]/[0.1]",
    iconText: "text-[#8B5CF6]",
  },
  Travel: {
    glow: "from-[#0071E3]/[0.1] via-[#EC4899]/[0.06] to-transparent",
    iconBg: "bg-[#0071E3]/[0.09]",
    iconText: "text-[#0071E3]",
  },
  "Personal Interests": {
    glow: "from-[#EC4899]/[0.1] via-[#8B5CF6]/[0.06] to-transparent",
    iconBg: "bg-[#EC4899]/[0.09]",
    iconText: "text-[#EC4899]",
  },
  "Favorite Moments": {
    glow: "from-[#FF3040]/[0.06] via-[#EC4899]/[0.06] to-transparent",
    iconBg: "bg-[#EC4899]/[0.09]",
    iconText: "text-[#EC4899]",
  },
};

const HEART_EMOJI_PATTERN =
  /[\u2764\u2665\u2763\u{1F493}-\u{1F49F}\u{1F90D}\u{1F90E}\u{1FA75}-\u{1FA77}]\uFE0F?/gu;

function cleanFavoriteMomentsTitle(title: string): string {
  const cleaned = title.replace(HEART_EMOJI_PATTERN, "").replace(/\s{2,}/g, " ").trim();
  return cleaned.length > 0 ? cleaned : "Favorite Moments";
}

export function PersonalGallery() {
  const { data, isDraftMode, openEditor } = useBiodata();
  const { beyondWork } = data;
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | BeyondCategory
  >("All");

  const filterTabs: Array<"All" | BeyondCategory> = [
    "All",
    ...beyondWork.categories,
  ];

  const visibleItems =
    selectedCategory === "All"
      ? beyondWork.items
      : beyondWork.items.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="beyond"
      aria-labelledby="beyond-heading"
      className="scroll-mt-24 px-[var(--section-px)] py-[var(--section-py)]"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div id="beyond-heading">
            <SectionHeading
              eyebrow="Life & Interests"
              title={beyondWork.heading}
              subtitle={beyondWork.subtitle}
            />
          </div>

          {isDraftMode ? (
            <button
              type="button"
              onClick={() => openEditor("beyond")}
              className="inline-flex items-center gap-2 self-start rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-medium text-[#111111] shadow-sm transition hover:border-[#0071E3]/30 hover:text-[#0071E3]"
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Customize Categories</span>
            </button>
          ) : null}
        </div>

        {/* Category Filter Pills */}
        <RevealBlock delay={0.08} className="mt-8 sm:mt-9">
          <div
            role="tablist"
            aria-label="Personal life categories"
            className="flex flex-wrap gap-1.5 sm:gap-2"
          >
            {filterTabs.map((tab) => {
              const isActive = selectedCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab)}
                  className={`relative rounded-full px-3.5 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                    isActive
                      ? "text-[#111111]"
                      : "text-[#6E6E73] hover:text-[#111111]"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="beyond-category-pill"
                      transition={{ duration: 0.4, ease: APPLE_EASE }}
                      className="absolute inset-0 -z-10 rounded-full border border-black/[0.07] bg-white shadow-[0_6px_18px_-6px_rgba(17,17,17,0.1)]"
                    />
                  ) : null}
                  <span className="gradient-hover-text">{tab}</span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* Text-focused editorial grid */}
        <div className="mt-7 grid gap-4 sm:mt-8 sm:gap-5 md:grid-cols-12">
          {visibleItems.map((item, idx) => {
            const spanClass =
              selectedCategory === "All"
                ? SPAN_CLASSES[item.layoutSize]
                : "md:col-span-12";
            const Icon = CATEGORY_ICONS[item.category] ?? Sparkles;
            const accent = CATEGORY_ACCENTS[item.category];
            const isFavoriteMoments =
              item.category === "Favorite Moments" ||
              item.id === "beyond-moments";
            const displayTitle = isFavoriteMoments
              ? cleanFavoriteMomentsTitle(item.title)
              : item.title;
            const hasCaption = Boolean(item.caption && item.caption.trim());

            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.04,
                  ease: APPLE_EASE,
                }}
                className={`apple-card group relative flex flex-col justify-between overflow-clip rounded-[2rem] p-5 sm:p-6 lg:p-9 ${spanClass}`}
              >
                {/* Soft editorial corner glow */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${accent.glow} blur-2xl`}
                />

                <div className="relative">
                  {/* Category Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent.iconBg} ${accent.iconText}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6E6E73] sm:text-xs sm:tracking-[0.14em]">
                        {item.category}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {isDraftMode ? (
                        <button
                          type="button"
                          onClick={() => openEditor("beyond")}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-black/[0.06] bg-[#F8F9FB] px-2.5 py-1 text-[11px] font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:text-[#0071E3] sm:px-3"
                        >
                          <PencilLine className="h-3 w-3" aria-hidden="true" />
                          <span>{hasCaption ? "Edit" : "Add Note"}</span>
                        </button>
                      ) : !hasCaption ? (
                        <span className="whitespace-nowrap rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
                          Editable Category
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Card Title (+ Interactive Heart beside Favorite Moments title) */}
                  <div className="mt-5 flex items-center justify-between gap-4 sm:mt-6 sm:justify-start">
                    <h3 className="font-display text-[clamp(1.25rem,2.5vw,1.65rem)] font-semibold tracking-[-0.02em]">
                      <span className="gradient-hover-on-group inline-block">
                        {displayTitle}
                      </span>
                    </h3>
                    {isFavoriteMoments ? <FavoriteHeartButton /> : null}
                  </div>

                  {/* Caption / Description */}
                  <div className="mt-3.5 sm:mt-4">
                    {hasCaption ? (
                      <p
                        className={`whitespace-pre-line text-[15px] leading-[1.85] text-[#111111]/85 sm:text-base ${
                          item.layoutSize === "wide" ? "max-w-3xl" : ""
                        }`}
                      >
                        {item.caption}
                      </p>
                    ) : (
                      <p
                        className={`rounded-2xl border border-dashed border-black/[0.08] bg-[#F8F9FB]/85 px-4 py-3.5 text-sm leading-relaxed text-[#6E6E73] ${
                          item.layoutSize === "wide" ? "max-w-2xl" : ""
                        }`}
                      >
                        Add a personal note or reflection for{" "}
                        <span className="font-medium text-[#111111]">
                          {displayTitle}
                        </span>{" "}
                        in Private Preview or{" "}
                        <code className="break-words font-mono text-xs">
                          src/data/personal-data.ts
                        </code>
                        .
                      </p>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

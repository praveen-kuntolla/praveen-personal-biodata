"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, Menu, SlidersHorizontal, X } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { APPLE_EASE } from "@/components/ui/RevealBlock";

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Intro" },
  { id: "introduction", label: "About" },
  { id: "details", label: "Details" },
  { id: "education", label: "Education" },
  { id: "work", label: "Work" },
  { id: "family", label: "Family" },
  { id: "beyond", label: "Beyond" },
];

export function FloatingNavigation() {
  const { isDraftMode, setIsDraftMode, openEditor } = useBiodata();
  const [activeId, setActiveId] = useState<string>("hero");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const trackedIds = [...NAV_ITEMS.map((item) => item.id), "closing"];

    const updateActiveSection = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 80) {
        setActiveId("closing");
        return;
      }

      const anchorY = window.innerHeight * 0.34;
      let current = NAV_ITEMS[0].id;

      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const activeLabel =
    activeId === "closing"
      ? "Closing"
      : (NAV_ITEMS.find((item) => item.id === activeId)?.label ?? "Intro");

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2">
        {/* Desktop & Tablet Floating Navigation Pill */}
        <nav
          aria-label="Primary section navigation"
          className={`apple-glass-nav hidden w-full items-center justify-between gap-2 rounded-full px-2.5 py-2 transition-all duration-500 md:flex lg:px-3 ${
            isScrolled
              ? "shadow-[0_16px_42px_-12px_rgba(17,17,17,0.14)]"
              : ""
          }`}
        >
          <a
            href="#hero"
            className="shrink-0 pl-2.5 pr-1 font-display text-[13px] font-semibold tracking-[-0.02em] lg:pl-3 lg:pr-2 lg:text-sm"
          >
            <span className="gradient-hover-text">Praveen K.</span>
          </a>

          <ul className="flex items-center gap-0.5 lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "page" : undefined}
                    className="relative inline-flex items-center rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors lg:px-3.5 lg:text-[13px]"
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ duration: 0.45, ease: APPLE_EASE }}
                        className="absolute inset-0 -z-10 rounded-full bg-black/[0.055]"
                      />
                    ) : null}
                    <span
                      className={
                        isActive
                          ? "gradient-hover-text font-semibold"
                          : "gradient-hover-muted"
                      }
                    >
                      {item.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Discreet Private Preview Controls */}
          <div className="flex shrink-0 items-center gap-1.5 pr-0.5">
            <button
              type="button"
              onClick={() => setIsDraftMode(!isDraftMode)}
              title={
                isDraftMode
                  ? "Switch to clean Family Share View"
                  : "Switch to Draft Preview Mode"
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-white/85 px-2.5 py-1.5 text-[11px] font-medium text-[#6E6E73] transition hover:border-[#0071E3]/30 hover:text-[#111111] lg:px-3 lg:text-[12px]"
            >
              <Eye className="h-3.5 w-3.5 text-[#0071E3]" aria-hidden="true" />
              <span>{isDraftMode ? "Draft" : "Share View"}</span>
            </button>

            <button
              type="button"
              onClick={() => openEditor("basics")}
              aria-label="Open Private Preview Editor"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#0071E3] lg:px-3.5 lg:text-[12px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Customize</span>
            </button>
          </div>
        </nav>

        {/* Mobile Floating Navigation Pill (320px–767px) */}
        <div className="relative flex w-full flex-col md:hidden">
          <div className="apple-glass-menu flex w-full items-center justify-between gap-2 rounded-full px-3 py-2 sm:px-3.5">
            <a
              href="#hero"
              className="shrink-0 font-display text-[13px] font-semibold tracking-[-0.02em] sm:text-sm"
            >
              <span className="gradient-hover-text">Praveen K.</span>
            </a>

            <span className="max-w-[96px] truncate rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73] sm:max-w-none">
              {activeLabel}
            </span>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => openEditor("basics")}
                aria-label="Customize details"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.07] bg-white text-[#111111]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileOpen ? (
              <motion.nav
                aria-label="Mobile section navigation"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.25, ease: APPLE_EASE }}
                className="apple-glass-menu mt-2 rounded-3xl p-3"
              >
                <ul className="grid grid-cols-2 gap-1.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? "bg-[#111111]/[0.06] text-[#111111]"
                              : "text-[#6E6E73] hover:bg-black/[0.03] hover:text-[#111111]"
                          }`}
                        >
                          <span>{item.label}</span>
                          {isActive ? (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-[#0071E3]"
                            />
                          ) : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDraftMode(!isDraftMode);
                      setMobileOpen(false);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-black/[0.04] px-3 py-2 text-xs font-medium text-[#111111]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#0071E3]" aria-hidden="true" />
                    <span>
                      {isDraftMode ? "Switch to Share View" : "Draft Mode"}
                    </span>
                  </button>
                </div>
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

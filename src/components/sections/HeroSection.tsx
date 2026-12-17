"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, MapPin, Sparkles } from "lucide-react";
import { useBiodata } from "@/context/BiodataContext";
import { APPLE_EASE } from "@/components/ui/RevealBlock";
import { MediaFrame } from "@/components/ui/MediaFrame";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const { data, isDraftMode, openEditor } = useBiodata();
  const { hero } = data;
  const prefersReducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const words = hero.heading.split(" ");

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (!sectionRef.current || !portraitWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(portraitWrapRef.current, {
        y: -36,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.9,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Personal introduction hero"
      className="relative flex min-h-[100dvh] items-center overflow-clip px-[var(--section-px)] pb-[clamp(3.75rem,7vw,5rem)] pt-[clamp(5.75rem,10vw,8rem)]"
    >
      {/* Subtle Apple-inspired ambient mesh lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
      >
        <div className="ambient-orb-primary absolute -left-24 top-10 h-[24rem] w-[24rem] rounded-full bg-[#0071E3]/[0.09] blur-[110px] sm:h-[34rem] sm:w-[34rem] lg:h-[36rem] lg:w-[36rem]" />
        <div className="ambient-orb-secondary absolute right-[-8%] top-[18%] h-[22rem] w-[22rem] rounded-full bg-[#8B5CF6]/[0.09] blur-[120px] sm:h-[32rem] sm:w-[32rem] lg:h-[34rem] lg:w-[34rem]" />
        <div className="ambient-orb-primary absolute bottom-[-10%] left-[25%] h-[20rem] w-[20rem] rounded-full bg-[#EC4899]/[0.07] blur-[115px] sm:h-[26rem] sm:w-[26rem] lg:h-[28rem] lg:w-[28rem]" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-12 md:gap-8 lg:gap-16">
        {/* Left editorial typography column */}
        <div className="flex flex-col items-start md:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: APPLE_EASE }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white/80 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#6E6E73] shadow-sm backdrop-blur-md sm:mb-6 sm:px-4"
          >
            <Sparkles
              className="h-3.5 w-3.5 text-[#0071E3]"
              aria-hidden="true"
            />
            <span className="gradient-hover-muted">{hero.eyebrow}</span>
          </motion.div>

          {/* Word-by-word staggered hero headline */}
          <h1 className="font-display text-[clamp(2.15rem,5.4vw,5.1rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-[#111111]">
            <span className="sr-only">{hero.heading}</span>
            <span aria-hidden="true" className="inline-flex flex-wrap gap-x-[0.26em]">
              {words.map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 24, filter: "blur(6px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.75,
                    delay: 0.12 + index * 0.1,
                    ease: APPLE_EASE,
                  }}
                  className="gradient-hover-text inline-block cursor-default pb-1"
                >
                  {word}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Full name displayed elegantly */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.36, ease: APPLE_EASE }}
            className="mt-4 flex flex-col items-start gap-2 sm:mt-5 xl:flex-row xl:flex-wrap xl:items-center xl:gap-x-4"
          >
            <p className="font-editorial text-[clamp(1.1rem,2vw,1.5rem)] font-medium tracking-[-0.015em] text-[#111111]">
              <span className="gradient-hover-text inline-block cursor-default">
                {hero.fullName}
              </span>
            </p>
            <span
              aria-hidden="true"
              className="hidden h-1 w-1 rounded-full bg-[#6E6E73]/40 xl:inline-block"
            />
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#6E6E73] sm:text-sm">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-[#0071E3]"
                aria-hidden="true"
              />
              <span>{hero.originLine}</span>
            </span>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.48, ease: APPLE_EASE }}
            className="mt-5 max-w-xl text-[clamp(1rem,1.9vw,1.325rem)] leading-[1.6] text-[#6E6E73] sm:mt-6 sm:leading-[1.55]"
          >
            {hero.subtitle}
          </motion.p>

          {/* Calm anchor action & scroll indicator */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.62, ease: APPLE_EASE }}
            className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10 sm:gap-5"
          >
            <a
              href="#introduction"
              className="group inline-flex items-center gap-3 rounded-full border border-black/[0.08] bg-white/90 px-5 py-3 text-sm font-medium text-[#111111] shadow-[0_12px_30px_-12px_rgba(17,17,17,0.16)] backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-[#0071E3]/25 hover:shadow-[0_18px_36px_-12px_rgba(0,113,227,0.22)] active:scale-[0.98] sm:px-6 sm:py-3.5"
            >
              <span className="gradient-hover-on-group">
                Begin Reading
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F9FB] text-[#111111] transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-[#0071E3]">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>

            {isDraftMode ? (
              <button
                type="button"
                onClick={() => openEditor("basics")}
                className="text-left text-xs font-medium text-[#6E6E73] transition hover:text-[#0071E3] sm:text-sm"
              >
                <span className="gradient-hover-muted">
                  Personalize details in Private Preview →
                </span>
              </button>
            ) : null}
          </motion.div>
        </div>

        {/* Right editorial portrait column */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.96, y: 20 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: APPLE_EASE }}
          className="relative mx-auto w-full max-w-[360px] sm:max-w-[420px] md:col-span-5 md:max-w-none"
        >
          <div ref={portraitWrapRef} className="relative will-change-transform">
            {/* Soft aura behind portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-[#0071E3]/15 via-[#8B5CF6]/12 to-[#EC4899]/14 blur-2xl"
            />
            <MediaFrame
              src={hero.portraitSrc}
              alt={hero.portraitAlt}
              isPlaceholder={hero.portraitIsPlaceholder}
              suggestedFile={hero.suggestedPortraitFile}
              preload
              aspectClassName="aspect-[4/5]"
              objectPositionClassName="object-[50%_20%]"
              sizes="(max-width: 767px) 88vw, (max-width: 1024px) 38vw, 42vw"
              showEditButton={isDraftMode}
              onReplaceClick={() => openEditor("photos")}
            />
          </div>
        </motion.div>
      </div>

      {/* Subtle bottom scroll cue */}
      <motion.a
        href="#introduction"
        aria-label="Scroll to personal introduction"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.95, duration: 0.7 }}
        className="group absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E6E73] sm:flex"
      >
        <span className="gradient-hover-muted">Scroll</span>
        <motion.span
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="h-7 w-[1px] bg-gradient-to-b from-[#111111]/35 via-[#0071E3]/60 to-transparent"
        />
      </motion.a>
    </section>
  );
}

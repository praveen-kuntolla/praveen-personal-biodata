"use client";

import React, { useCallback, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";

const FAVORITE_LIKED_STORAGE_KEY =
  "praveen_biodata_favorite_moments_liked_v1";

const listeners = new Set<() => void>();

function readLikedFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(FAVORITE_LIKED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeLikedStore(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === FAVORITE_LIKED_STORAGE_KEY) {
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function writeLikedToStorage(nextLiked: boolean) {
  try {
    window.localStorage.setItem(
      FAVORITE_LIKED_STORAGE_KEY,
      nextLiked ? "true" : "false",
    );
  } catch {
    // Ignore storage write errors (e.g., private browsing quota)
  }
  listeners.forEach((listener) => listener());
}

const BURST_PARTICLES = [
  { id: 0, x: 0, y: -22, size: 7, isHeart: true, color: "#FF3040" },
  { id: 1, x: 19, y: -12, size: 4, isHeart: false, color: "#EC4899" },
  { id: 2, x: 20, y: 11, size: 6, isHeart: true, color: "#FF3040" },
  { id: 3, x: 0, y: 22, size: 4, isHeart: false, color: "#FF3040" },
  { id: 4, x: -20, y: 11, size: 6, isHeart: true, color: "#EC4899" },
  { id: 5, x: -19, y: -12, size: 4, isHeart: false, color: "#FF3040" },
] as const;

export function FavoriteHeartButton() {
  const prefersReducedMotion = useReducedMotion();
  const liked = useSyncExternalStore(
    subscribeLikedStore,
    readLikedFromStorage,
    () => false,
  );
  const [burstKey, setBurstKey] = useState(0);

  const handleToggle = useCallback(() => {
    const nextLiked = !liked;
    writeLikedToStorage(nextLiked);
    if (nextLiked && !prefersReducedMotion) {
      setBurstKey((prev) => prev + 1);
    }
  }, [liked, prefersReducedMotion]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={liked}
      aria-label={
        liked
          ? "Unlike Favorite Moments"
          : "Like Favorite Moments"
      }
      className={`group/heart relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 ${
        liked
          ? "border-[#FF3040]/25 bg-[#FF3040]/[0.08] shadow-[0_0_20px_rgba(255,48,64,0.22)]"
          : "border-black/[0.08] bg-[#F8F9FB] hover:border-[#FF3040]/25 hover:bg-[#FF3040]/[0.04]"
      }`}
    >
      {/* Subtle radial glow wave on like */}
      <AnimatePresence>
        {burstKey > 0 && liked && !prefersReducedMotion ? (
          <motion.span
            key={`glow-${burstKey}`}
            aria-hidden="true"
            initial={{ opacity: 0.55, scale: 0.65 }}
            animate={{ opacity: 0, scale: 1.75 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full bg-[#FF3040]/30 blur-[2px]"
          />
        ) : null}
      </AnimatePresence>

      {/* Tiny radial heart & dot particles */}
      <AnimatePresence>
        {burstKey > 0 && liked && !prefersReducedMotion
          ? BURST_PARTICLES.map((p) => (
              <motion.span
                key={`particle-${burstKey}-${p.id}`}
                aria-hidden="true"
                initial={{ opacity: 0.95, scale: 0.3, x: 0, y: 0 }}
                animate={{
                  opacity: 0,
                  scale: [0.5, 1.1, 0.7],
                  x: p.x,
                  y: p.y,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.58,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute flex items-center justify-center"
              >
                {p.isHeart ? (
                  <Heart
                    style={{ width: p.size, height: p.size, color: p.color }}
                    fill={p.color}
                    strokeWidth={0}
                  />
                ) : (
                  <span
                    style={{
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                    }}
                    className="rounded-full"
                  />
                )}
              </motion.span>
            ))
          : null}
      </AnimatePresence>

      {/* Main Heart icon with 1 -> 1.25 -> 1 pop animation */}
      <motion.span
        key={liked && burstKey > 0 ? `pop-${burstKey}` : "idle"}
        initial={
          liked && burstKey > 0 && !prefersReducedMotion
            ? { scale: 1 }
            : false
        }
        animate={
          liked && burstKey > 0 && !prefersReducedMotion
            ? { scale: [1, 1.25, 1] }
            : { scale: 1 }
        }
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex items-center justify-center"
      >
        <Heart
          aria-hidden="true"
          className={`h-[18px] w-[18px] transition-colors duration-200 ${
            liked
              ? "text-[#FF3040]"
              : "text-[#6E6E73] group-hover/heart:text-[#FF3040]/70"
          }`}
          fill={liked ? "#FF3040" : "none"}
          strokeWidth={liked ? 2 : 1.85}
        />
      </motion.span>
    </button>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

interface MediaFrameProps {
  src: string;
  alt: string;
  isPlaceholder?: boolean;
  suggestedFile?: string;
  preload?: boolean;
  aspectClassName?: string;
  className?: string;
  sizes?: string;
  objectPositionClassName?: string;
  onReplaceClick?: () => void;
  showEditButton?: boolean;
  overlayContent?: React.ReactNode;
}

export function MediaFrame({
  src,
  alt,
  isPlaceholder = false,
  suggestedFile,
  preload = false,
  aspectClassName = "aspect-[4/5]",
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  objectPositionClassName = "object-[50%_20%]",
  onReplaceClick,
  showEditButton = false,
  overlayContent,
}: MediaFrameProps) {
  const isDataUrl = src.startsWith("data:") || src.startsWith("blob:");
  const isSvg = src.toLowerCase().endsWith(".svg");

  return (
    <div
      className={`group relative overflow-hidden rounded-[clamp(1.5rem,3vw,2rem)] border border-black/[0.06] bg-white shadow-[0_24px_60px_-24px_rgba(17,17,17,0.12)] ${aspectClassName} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        unoptimized={isSvg || isDataUrl}
        className={`object-cover ${objectPositionClassName} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.035] group-active:scale-[1.02]`}
      />

      {/* Subtle editorial overlay gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/[0.16] via-transparent to-white/[0.12] opacity-70 transition-opacity duration-500 group-hover:opacity-90"
      />

      {/* Draft-mode quick photo replace trigger */}
      {showEditButton && onReplaceClick ? (
        <button
          type="button"
          onClick={onReplaceClick}
          className="absolute right-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-medium text-[#111111] shadow-sm backdrop-blur-md transition hover:bg-white hover:text-[#0071E3] active:scale-95 focus-visible:outline-none sm:right-4 sm:top-4"
        >
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isPlaceholder ? "Preview Photo" : "Change Photo"}</span>
        </button>
      ) : null}

      {/* Placeholder indicator pill at bottom if not yet replaced */}
      {isPlaceholder && suggestedFile && !overlayContent ? (
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2 rounded-2xl border border-white/75 bg-white/88 px-3 py-2 text-[11px] text-[#6E6E73] backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:px-3.5 sm:py-2.5 sm:text-xs">
          <span className="shrink-0 font-medium text-[#111111]">
            Photo Slot Ready
          </span>
          <span className="truncate font-mono text-[10px] text-[#6E6E73] sm:text-[11px]">
            {suggestedFile}
          </span>
        </div>
      ) : null}

      {overlayContent ? (
        <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6">
          {overlayContent}
        </div>
      ) : null}
    </div>
  );
}

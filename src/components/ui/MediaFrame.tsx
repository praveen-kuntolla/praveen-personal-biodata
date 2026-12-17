"use client";

import React from "react";
import Image from "next/image";

interface MediaFrameProps {
  src: string;
  alt: string;
  preload?: boolean;
  aspectClassName?: string;
  className?: string;
  sizes?: string;
  objectPositionClassName?: string;
  overlayContent?: React.ReactNode;
}

export function MediaFrame({
  src,
  alt,
  preload = false,
  aspectClassName = "aspect-[4/5]",
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  objectPositionClassName = "object-[50%_20%]",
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

      {overlayContent ? (
        <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6">
          {overlayContent}
        </div>
      ) : null}
    </div>
  );
}

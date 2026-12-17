"use client";

import React, { useEffect } from "react";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page render error:", error.digest ?? error.name);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-clip bg-[#F8F9FB] px-5 py-16 text-[#111111]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
      >
        <div className="ambient-orb-primary absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#0071E3]/[0.08] blur-[110px]" />
        <div className="ambient-orb-secondary absolute bottom-10 right-[-8%] h-96 w-96 rounded-full bg-[#8B5CF6]/[0.08] blur-[120px]" />
      </div>

      <div className="apple-card w-full max-w-md rounded-[2rem] p-8 text-center sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">
          Temporary Interruption
        </p>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-[#111111]">
          Unable to Load Right Now
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
          The latest published biodata could not be reached at this moment.
          Please try again in a few seconds.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#0071E3]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </div>
    </main>
  );
}

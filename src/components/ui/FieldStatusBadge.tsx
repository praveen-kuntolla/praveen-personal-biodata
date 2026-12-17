"use client";

import React from "react";
import { CheckCircle2, PencilLine } from "lucide-react";

interface FieldStatusBadgeProps {
  verified: boolean;
  isDraftMode: boolean;
  onEdit?: () => void;
  label?: string;
}

export function FieldStatusBadge({
  verified,
  isDraftMode,
  onEdit,
  label,
}: FieldStatusBadgeProps) {
  if (verified) {
    if (!isDraftMode) return null;
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#0071E3]/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-[#0071E3]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>{label ?? "Verified"}</span>
      </span>
    );
  }

  if (isDraftMode && onEdit) {
    return (
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#8B5CF6]/25 bg-[#8B5CF6]/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73] transition hover:border-[#0071E3]/40 hover:bg-[#0071E3]/[0.08] hover:text-[#0071E3]"
      >
        <PencilLine className="h-3 w-3" aria-hidden="true" />
        <span>{label ?? "Editable"}</span>
      </button>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
      {label ?? "Pending"}
    </span>
  );
}

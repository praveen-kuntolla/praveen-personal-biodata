"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Copy,
  Eye,
  ImagePlus,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { EditorTab, useBiodata } from "@/context/BiodataContext";
import { APPLE_EASE } from "@/components/ui/RevealBlock";

const TABS: Array<{ id: EditorTab; label: string }> = [
  { id: "basics", label: "Details" },
  { id: "story", label: "Story" },
  { id: "family", label: "Family" },
  { id: "beyond", label: "Beyond" },
  { id: "photos", label: "Photos" },
];

export function PrivatePreviewDrawer() {
  const { isEditorOpen, closeEditor, data, draftVersion } = useBiodata();

  useEffect(() => {
    if (!isEditorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEditor();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditorOpen, closeEditor]);

  return (
    <AnimatePresence>
      {isEditorOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Private preview editor"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeEditor}
            className="fixed inset-0 bg-black/25 backdrop-blur-sm"
          />

          <DrawerPanel
            key={`${draftVersion === 0 ? "initial" : "draft"}-${
              data.personalDetails.languagesKnown.additionalLanguages.length === 0
                ? "empty-lang"
                : "has-lang"
            }`}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}

function DrawerPanel() {
  const {
    data,
    computedAge,
    formattedDob,
    isDraftMode,
    setIsDraftMode,
    closeEditor,
    activeEditorTab,
    setActiveEditorTab,
    updatePersonalDetail,
    updateAdditionalLanguages,
    updateIntroPrompt,
    updateFamilyField,
    updateBeyondItem,
    updateLocalImage,
    resetDraft,
    hasLocalEdits,
  } = useBiodata();

  const [copied, setCopied] = useState(false);
  const [languagesInput, setLanguagesInput] = useState(() =>
    data.personalDetails.languagesKnown.additionalLanguages.join(", "),
  );

  const handleImageUpload = (
    target: "heroPortrait" | "introPortrait",
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateLocalImage(target, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setLanguagesInput("");
    resetDraft();
  };

  const handleCopyConfig = async () => {
    try {
      const sanitized = {
        ...data,
        hero: {
          ...data.hero,
          portraitSrc: data.hero.portraitSrc.startsWith("data:")
            ? data.hero.suggestedPortraitFile.replace(/^\/public/, "")
            : data.hero.portraitSrc,
        },
        introduction: {
          ...data.introduction,
          portraitSrc: data.introduction.portraitSrc.startsWith("data:")
            ? data.introduction.suggestedPortraitFile.replace(/^\/public/, "")
            : data.introduction.portraitSrc,
        },
      };

      const snippet = `// Paste into initialPersonalBiodata in src/data/personal-data.ts\nexport const initialPersonalBiodata: PersonalBiodataConfig = ${JSON.stringify(sanitized, null, 2)};`;
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API blocked
    }
  };

  return (
    <motion.aside
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.42, ease: APPLE_EASE }}
      className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-black/[0.08] bg-[#F8F9FB] shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/[0.07] bg-white/90 px-6 py-4 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[#0071E3]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-[#111111]">
              Private Preview Studio
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#6E6E73]">
            Edit details locally before sharing or updating{" "}
            <code className="font-mono text-[11px]">personal-data.ts</code>
          </p>
        </div>

        <button
          type="button"
          onClick={closeEditor}
          aria-label="Close editor"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.05] text-[#111111] transition hover:bg-black/[0.1]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Draft vs Share Mode Toggle */}
      <div className="flex items-center justify-between border-b border-black/[0.06] bg-white/70 px-6 py-3">
        <div className="flex items-center gap-2 text-xs text-[#6E6E73]">
          <Eye className="h-3.5 w-3.5 text-[#0071E3]" aria-hidden="true" />
          <span>
            {isDraftMode
              ? "Draft cues visible on page"
              : "Clean Family Share View active"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsDraftMode(!isDraftMode)}
          className="rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-medium text-[#111111] transition hover:border-[#0071E3]/40 hover:text-[#0071E3]"
        >
          {isDraftMode ? "Preview Share View" : "Show Edit Cues"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-black/[0.06] bg-white px-6 py-2.5">
        {TABS.map((tab) => {
          const active = activeEditorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveEditorTab(tab.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-[#111111] text-white"
                  : "text-[#6E6E73] hover:bg-black/[0.05] hover:text-[#111111]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Form Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
        {activeEditorTab === "basics" ? (
          <>
            <div className="rounded-2xl border border-[#0071E3]/15 bg-white p-4">
              <label
                htmlFor="dob-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
              >
                Date of Birth (Auto-calculates Age)
              </label>
              <input
                id="dob-input"
                type="date"
                value={data.personalDetails.dateOfBirth.value ?? ""}
                onChange={(e) =>
                  updatePersonalDetail("dateOfBirth", e.target.value)
                }
                className="mt-2 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
              />
              <p className="mt-2 text-xs text-[#6E6E73]">
                {computedAge !== null && formattedDob
                  ? `Formatted: ${formattedDob} · Calculated Age: ${computedAge} Years`
                  : "Select a verified date to verify live age calculation."}
              </p>
            </div>

            <EditorInput
              id="height-input"
              label="Height"
              placeholder='e.g., 5&apos;10" (178 cm)'
              value={data.personalDetails.height.value ?? ""}
              onChange={(val) => updatePersonalDetail("height", val)}
            />

            <EditorInput
              id="nationality-input"
              label="Nationality"
              placeholder="e.g., Indian"
              value={data.personalDetails.nationality.value ?? ""}
              onChange={(val) => updatePersonalDetail("nationality", val)}
            />

            <EditorInput
              id="marital-input"
              label="Marital Status"
              placeholder="e.g., Never Married"
              value={data.personalDetails.maritalStatus.value ?? ""}
              onChange={(val) => updatePersonalDetail("maritalStatus", val)}
            />

            <EditorInput
              id="hometown-input"
              label="Hometown (Verified: Hyderabad, India)"
              placeholder="Hyderabad, India"
              value={data.personalDetails.hometown.value ?? ""}
              onChange={(val) => updatePersonalDetail("hometown", val)}
            />

            <EditorInput
              id="location-input"
              label="Current Location (Verified: Sri Lanka)"
              placeholder="Sri Lanka"
              value={data.personalDetails.currentLocation.value ?? ""}
              onChange={(val) => updatePersonalDetail("currentLocation", val)}
            />

            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <label
                htmlFor="languages-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
              >
                Additional Languages (English verified)
              </label>
              <input
                id="languages-input"
                type="text"
                placeholder="e.g., Telugu, Hindi"
                value={languagesInput}
                onChange={(e) => {
                  setLanguagesInput(e.target.value);
                  updateAdditionalLanguages(e.target.value.split(","));
                }}
                className="mt-2 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-[#6E6E73]">
                Separate multiple languages with commas.
              </p>
            </div>
          </>
        ) : null}

        {activeEditorTab === "story" ? (
          <div className="space-y-4">
            {data.introduction.storyPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className="rounded-2xl border border-black/[0.06] bg-white p-4"
              >
                <label
                  htmlFor={`story-${prompt.id}`}
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
                >
                  {prompt.title}
                </label>
                <textarea
                  id={`story-${prompt.id}`}
                  rows={4}
                  placeholder={prompt.prompt}
                  value={prompt.content ?? ""}
                  onChange={(e) => updateIntroPrompt(prompt.id, e.target.value)}
                  className="mt-2 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3.5 py-2.5 text-sm leading-relaxed text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        ) : null}

        {activeEditorTab === "family" ? (
          <div className="space-y-4">
            <EditorInput
              id="father-input"
              label="Father's Name"
              placeholder="Enter father's name"
              value={data.family.fatherName.value ?? ""}
              onChange={(val) => updateFamilyField("fatherName", val)}
            />
            <EditorInput
              id="mother-input"
              label="Mother's Name"
              placeholder="Enter mother's name"
              value={data.family.motherName.value ?? ""}
              onChange={(val) => updateFamilyField("motherName", val)}
            />
            <EditorInput
              id="family-location-input"
              label="Family Location"
              placeholder="e.g., Hyderabad, India"
              value={data.family.familyLocation.value ?? ""}
              onChange={(val) => updateFamilyField("familyLocation", val)}
            />
            <EditorInput
              id="siblings-input"
              label="Siblings"
              placeholder="e.g., 1 younger sister"
              value={data.family.siblings.value ?? ""}
              onChange={(val) => updateFamilyField("siblings", val)}
            />
            <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
              <label
                htmlFor="family-bg-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
              >
                Family Background
              </label>
              <textarea
                id="family-bg-input"
                rows={4}
                placeholder={data.family.familyBackground.placeholder}
                value={data.family.familyBackground.value ?? ""}
                onChange={(e) =>
                  updateFamilyField("familyBackground", e.target.value)
                }
                className="mt-2 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3.5 py-2.5 text-sm leading-relaxed text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {activeEditorTab === "beyond" ? (
          <div className="space-y-4">
            {data.beyondWork.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-black/[0.06] bg-white p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3]">
                  {item.category}
                </p>
                <label
                  htmlFor={`beyond-title-${item.id}`}
                  className="mt-2.5 block text-xs font-medium text-[#6E6E73]"
                >
                  Display Title
                </label>
                <input
                  id={`beyond-title-${item.id}`}
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    updateBeyondItem(item.id, { title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3 py-2 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                />
                <label
                  htmlFor={`beyond-caption-${item.id}`}
                  className="mt-3 block text-xs font-medium text-[#6E6E73]"
                >
                  Personal Note / Caption
                </label>
                <textarea
                  id={`beyond-caption-${item.id}`}
                  rows={2}
                  placeholder="Share a genuine note about this interest or moment..."
                  value={item.caption ?? ""}
                  onChange={(e) =>
                    updateBeyondItem(item.id, { caption: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3 py-2 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        ) : null}

        {activeEditorTab === "photos" ? (
          <div className="space-y-4">
            <p className="rounded-2xl border border-black/[0.06] bg-white p-4 text-xs leading-relaxed text-[#6E6E73]">
              Preview your Hero and Introduction portrait photographs directly in
              the browser, or place finalized portrait files inside{" "}
              <code className="font-mono text-[#111111]">/public/images/</code>{" "}
              and reference them in{" "}
              <code className="font-mono text-[#111111]">
                src/data/personal-data.ts
              </code>
              .
            </p>

            <PhotoUploadRow
              label="Hero Portrait"
              hint={data.hero.suggestedPortraitFile}
              isPlaceholder={data.hero.portraitIsPlaceholder}
              onUpload={(e) => handleImageUpload("heroPortrait", e)}
            />

            <PhotoUploadRow
              label="Introduction Portrait"
              hint={data.introduction.suggestedPortraitFile}
              isPlaceholder={data.introduction.portraitIsPlaceholder}
              onUpload={(e) => handleImageUpload("introPortrait", e)}
            />
          </div>
        ) : null}
      </div>

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.07] bg-white px-6 py-4">
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasLocalEdits}
          className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] px-3.5 py-2 text-xs font-medium text-[#6E6E73] transition hover:text-[#111111] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>

        <button
          type="button"
          onClick={handleCopyConfig}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0071E3]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied Config</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy personal-data.ts</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}

function EditorInput({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
      />
    </div>
  );
}

function PhotoUploadRow({
  label,
  hint,
  isPlaceholder,
  onUpload,
}: {
  label: string;
  hint: string;
  isPlaceholder: boolean;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#111111]">{label}</p>
        <p className="truncate font-mono text-[11px] text-[#6E6E73]">{hint}</p>
      </div>

      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#F8F9FB] px-3.5 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#0071E3]/40 hover:text-[#0071E3]">
        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isPlaceholder ? "Upload" : "Replace"}</span>
        <input
          type="file"
          accept="image/*"
          onChange={onUpload}
          className="sr-only"
        />
      </label>
    </div>
  );
}

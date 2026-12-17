import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { BiodataExperience } from "@/components/BiodataExperience";
import { getServerAdminSession } from "@/lib/server/auth";
import { getAdminCmsState } from "@/lib/server/storage";

export const metadata: Metadata = {
  title: "Draft Preview — Praveen Kumar Kuntolla",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedPreviewView() {
  await connection();
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login?next=/preview");
  }

  const state = await getAdminCmsState();
  return (
    <BiodataExperience
      initialData={state.draft.data}
      viewMode="preview"
      hasUnpublishedChanges={state.hasUnpublishedChanges}
    />
  );
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FB]" />}>
      <ProtectedPreviewView />
    </Suspense>
  );
}

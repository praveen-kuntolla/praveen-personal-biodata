import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getServerAdminSession } from "@/lib/server/auth";
import { getAdminCmsState } from "@/lib/server/storage";

export const metadata: Metadata = {
  title: "Admin Studio — Praveen Kumar Kuntolla",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedAdminView() {
  await connection();
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const state = await getAdminCmsState();
  return <AdminDashboard initialState={state} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FB]" />}>
      <ProtectedAdminView />
    </Suspense>
  );
}

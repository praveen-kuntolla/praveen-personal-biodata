import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  getServerAdminSession,
  isAdminAuthConfigured,
} from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Admin Sign In — Praveen Kumar Kuntolla",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  await connection();
  const session = await getServerAdminSession();
  if (session) {
    redirect("/admin");
  }

  const resolvedParams = await searchParams;
  const nextPath =
    typeof resolvedParams?.next === "string" ? resolvedParams.next : "/admin";

  return (
    <AdminLoginForm
      authConfigured={isAdminAuthConfigured()}
      nextPath={nextPath}
    />
  );
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FB]" />}>
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}

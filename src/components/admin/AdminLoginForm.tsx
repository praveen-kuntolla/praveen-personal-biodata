"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export function AdminLoginForm({
  authConfigured,
  nextPath,
}: {
  authConfigured: boolean;
  nextPath: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/admin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authConfigured) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-clip bg-[#F8F9FB] px-5 py-12 text-[#111111]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip"
      >
        <div className="ambient-orb-primary absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#0071E3]/[0.09] blur-[110px]" />
        <div className="ambient-orb-secondary absolute right-[-8%] bottom-[12%] h-96 w-96 rounded-full bg-[#8B5CF6]/[0.09] blur-[120px]" />
      </div>

      <div className="w-full max-w-md">
        <div className="apple-card rounded-[2rem] p-7 sm:p-10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0071E3]/[0.09] text-[#0071E3]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
                Protected Studio
              </p>
              <h1 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#111111]">
                Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#6E6E73]">
            Sign in to edit draft details, preview unpublished updates, and
            publish to your public biodata page.
          </p>

          {!authConfigured ? (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-[#FF3040]/25 bg-[#FF3040]/[0.06] p-4 text-xs leading-relaxed text-[#111111]"
            >
              <p className="font-semibold text-[#FF3040]">
                Authentication Not Configured
              </p>
              <p className="mt-1 text-[#6E6E73]">
                Set <code className="font-mono text-[#111111]">ADMIN_PASSWORD</code>{" "}
                and <code className="font-mono text-[#111111]">SESSION_SECRET</code>{" "}
                in your environment variables (Netlify Site Settings or{" "}
                <code className="font-mono text-[#111111]">.env.local</code>).
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]"
                >
                  Admin Password
                </label>
                <div className="relative mt-2">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-xl border border-black/[0.1] bg-[#F8F9FB] py-3 pl-10 pr-4 text-sm text-[#111111] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#FF3040]/25 bg-[#FF3040]/[0.06] px-3.5 py-2.5 text-xs font-medium text-[#FF3040]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading || !password}
                className="w-full rounded-full bg-[#111111] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#0071E3] disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Sign In"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-black/[0.06] pt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] transition hover:text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Public Biodata</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

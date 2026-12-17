"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginClient({ supabaseReady }: { supabaseReady: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error ?? "Invalid administrator credentials.");
        return;
      }

      if (data.mfaRequired && data.factorId) {
        setMfaFactorId(data.factorId);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setStatusMsg("Network error while verifying administrator credentials.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaFactorId) return;
    setLoading(true);
    setStatusMsg(null);

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setStatusMsg("Supabase client unavailable.");
        return;
      }
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: mfaCode.trim(),
      });
      if (error) {
        setStatusMsg(error.message);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setStatusMsg("Unable to verify authenticator code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-[#C9A24A]/50 bg-white p-6 shadow-sm">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#8B1428] px-3 py-1 text-[11px] font-semibold text-white">
        <ShieldCheck className="h-3.5 w-3.5 text-[#C9A24A]" />
        <span>HAVENTRA Admin Console</span>
      </div>

      <h1 className="font-display mt-3 text-2xl font-bold text-[#29221E]">
        Authorized Administrator Sign In
      </h1>
      <p className="mt-1 text-xs leading-relaxed text-[#5E524C]">
        Admin and Staff privileges are strictly verified on the server and cannot be assigned through public signup. TOTP Multi-Factor Authentication is supported automatically when enrolled.
      </p>

      {!supabaseReady && (
        <div className="mt-4 rounded-xl border border-[#C9A24A]/60 bg-[#FFF8EC] p-3 text-xs text-[#7A5B14]">
          Supabase environment variables are not configured yet.
        </div>
      )}

      {!mfaFactorId ? (
        <form onSubmit={handleAdminSignIn} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              Admin / Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#8B1428] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#6E0F1F] disabled:opacity-60"
          >
            <Lock className="h-4 w-4 text-[#C9A24A]" />
            <span>{loading ? "Verifying..." : "Sign In to Admin Console"}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyMfa} className="mt-5 space-y-4">
          <div className="rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] p-3 text-xs text-[#29221E]">
            <strong>MFA Verification Required:</strong> Enter the 6-digit code from your authenticator app.
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              6-Digit Authenticator Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              required
              minLength={6}
              maxLength={6}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="000000"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-center font-mono text-base tracking-widest text-[#29221E]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || mfaCode.length !== 6}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#8B1428] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#6E0F1F] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4 text-[#C9A24A]" />
            <span>{loading ? "Verifying MFA..." : "Verify & Continue"}</span>
          </button>
        </form>
      )}

      {statusMsg && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          {statusMsg}
        </p>
      )}
    </div>
  );
}

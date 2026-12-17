"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  Clock,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Store,
  User,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { AccountSessionSummary } from "@/types/domain";

export function AccountModeSwitcher({
  session,
  onNavigate,
}: {
  session: AccountSessionSummary;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleModeSwitch(targetMode: "customer" | "vendor") {
    setSwitching(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/account/mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: targetMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to switch mode.");
        return;
      }
      setOpen(false);
      onNavigate?.();
      router.push(data.redirectTo ?? (targetMode === "vendor" ? "/vendor" : "/customer"));
      router.refresh();
    } catch {
      setErrorMsg("Network error while switching mode.");
    } finally {
      setSwitching(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    onNavigate?.();
    router.push("/");
    router.refresh();
  }

  if (!session.isAuthenticated) {
    return (
      <div className="rounded-2xl border border-[#C9A24A]/45 bg-[#FFF8EC] p-3 space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5B14]">
          {t.modeSwitcher.myAccount}
        </p>
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B1428] px-3 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F] transition"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>{t.nav.signIn}</span>
        </Link>
        <Link
          href="/vendor/register"
          onClick={onNavigate}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#C9A24A] bg-white px-3 py-2 text-xs font-semibold text-[#7A5B14] hover:bg-[#FFF3D6]/50 transition"
        >
          <Store className="h-3.5 w-3.5" />
          <span>{t.modeSwitcher.becomeVendor}</span>
        </Link>
      </div>
    );
  }

  const displayName =
    session.fullName || session.email?.split("@")[0] || "HAVENTRA Member";

  return (
    <div className="rounded-2xl border border-[#C9A24A]/45 bg-[#FFF8EC] p-2.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl p-1.5 text-left hover:bg-white transition"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8B1428] text-xs font-bold text-white">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#29221E]">
              {displayName}
            </p>
            <span className="inline-block rounded bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] font-semibold text-[#7A5B14]">
              {session.activeMode === "vendor"
                ? t.modeSwitcher.activeModeBadgeVendor
                : t.modeSwitcher.activeModeBadgeCustomer}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#5E524C] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-2 space-y-1 border-t border-[#C9A24A]/35 pt-2 text-xs">
          <button
            type="button"
            disabled={switching}
            onClick={() => handleModeSwitch("customer")}
            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-medium transition ${
              session.activeMode === "customer"
                ? "bg-[#8B1428]/10 text-[#8B1428]"
                : "text-[#29221E] hover:bg-white"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{t.modeSwitcher.customerMode}</span>
          </button>

          {session.vendorStatus === "approved" ? (
            <button
              type="button"
              disabled={switching}
              onClick={() => handleModeSwitch("vendor")}
              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-medium transition ${
                session.activeMode === "vendor"
                  ? "bg-[#8B1428]/10 text-[#8B1428]"
                  : "text-[#29221E] hover:bg-white"
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#C9A24A]" />
              <span>{t.modeSwitcher.switchToVendor}</span>
            </button>
          ) : session.vendorStatus === "pending" ? (
            <Link
              href="/vendor"
              onClick={onNavigate}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-medium text-[#7A5B14] hover:bg-white"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{t.modeSwitcher.pendingApproval}</span>
            </Link>
          ) : (
            <Link
              href="/vendor/register"
              onClick={onNavigate}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-semibold text-[#7A5B14] hover:bg-white"
            >
              <Store className="h-3.5 w-3.5" />
              <span>{t.modeSwitcher.becomeVendor}</span>
            </Link>
          )}

          <Link
            href="/profile"
            onClick={onNavigate}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[#29221E] hover:bg-white"
          >
            <User className="h-3.5 w-3.5" />
            <span>{t.modeSwitcher.myProfile}</span>
          </Link>

          <Link
            href="/customer/settings"
            onClick={onNavigate}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[#29221E] hover:bg-white"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{t.modeSwitcher.settings}</span>
          </Link>

          {(session.role === "admin" || session.role === "staff") && (
            <Link
              href="/admin"
              onClick={onNavigate}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 font-semibold text-[#8B1428] hover:bg-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.nav.adminPortal}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.modeSwitcher.logout}</span>
          </button>

          {errorMsg && (
            <p className="rounded-lg bg-rose-50 p-2 text-[11px] text-rose-700">
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#C9A24A]/40 bg-[#FFF8EC] p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A24A]/50 bg-white text-[#8B1428]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-base font-bold text-[#29221E]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5E524C]">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E0F1F]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xs">
      <AlertTriangle className="mx-auto h-10 w-10 text-[#B42318]" />
      <h2 className="font-display mt-3 text-2xl font-bold text-[#1B1615]">
        Something went wrong
      </h2>
      <p className="mt-2 text-xs text-[#5F5551]">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#B42318] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8A1C13]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Try Again</span>
      </button>
    </div>
  );
}

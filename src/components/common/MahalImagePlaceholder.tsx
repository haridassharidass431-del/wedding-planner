"use client";

import { Building2, Camera } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

/**
 * Honest visual placeholder displayed whenever a Mahal or vendor has not yet
 * uploaded admin-approved real photographs. Never substitutes misleading stock photos.
 */
export function MahalImagePlaceholder({
  title,
  compact = false,
}: {
  title: string;
  compact?: boolean;
}) {
  const { locale } = useLanguage();

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#8B1428] via-[#6E0F1F] to-[#3B0A14] p-4 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C9A24A]/70 bg-[#FFF8EC]/15 text-[#C9A24A] shadow-xs">
        <Building2 className="h-5 w-5" />
      </div>
      <p className="mt-2.5 line-clamp-1 max-w-[240px] text-xs font-bold text-[#FFF8EC]">
        {title}
      </p>
      {!compact && (
        <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#C9A24A]/35 bg-[#FFF8EC]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#FFF8EC]">
          <Camera className="h-3 w-3 text-[#C9A24A]" />
          <span>
            {locale === "ta"
              ? "உண்மையான மஹால் புகைப்படம் பதிவேற்றப்படவில்லை"
              : "Genuine Mahal photo pending vendor upload"}
          </span>
        </p>
      )}
    </div>
  );
}

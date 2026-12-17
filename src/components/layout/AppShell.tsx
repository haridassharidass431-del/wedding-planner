"use client";

import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import type { AccountSessionSummary, VendorSummary } from "@/types/domain";
import { cn } from "@/lib/utils/cn";
import { Footer } from "./Footer";
import { LeftSidebar } from "./LeftSidebar";
import { MobileNav } from "./MobileNav";
import { MobileTopBar } from "./MobileTopBar";
import { RightRail } from "./RightRail";

export function AppShell({
  session,
  recommendedVendors = [],
  children,
}: {
  session: AccountSessionSummary;
  recommendedVendors?: VendorSummary[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isWorkspace =
    pathname.startsWith("/vendor") || pathname.startsWith("/admin");
  const isVendorProfile = pathname.startsWith("/vendors/");
  const isReelsRoute = pathname === "/reels";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F5EF] text-[#29221E]">
      <Suspense fallback={null}>
        <LeftSidebar
          session={session}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </Suspense>
      <MobileTopBar session={session} sidebarCollapsed={sidebarCollapsed} />

      <div
        className={cn(
          "transition-all duration-200",
          sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-[252px] xl:pl-[264px]"
        )}
      >
        <div
          className={`mx-auto flex items-start gap-7 px-3.5 py-4 sm:px-6 lg:py-6 ${
            isWorkspace
              ? "max-w-[1600px]"
              : isReelsRoute
              ? "max-w-[440px] justify-center gap-0 px-0 py-0"
              : isVendorProfile
              ? "max-w-[960px] justify-center"
              : "max-w-[1160px] justify-center"
          }`}
        >
          <main
            className={`min-w-0 flex-1 pb-24 lg:pb-6 ${
              isWorkspace
                ? "max-w-none"
                : isReelsRoute
                ? "max-w-[440px] pb-20 lg:pb-0"
                : isVendorProfile
                ? "max-w-[920px]"
                : "max-w-[780px]"
            }`}
          >
            {children}
            {!isReelsRoute && <Footer />}
          </main>
          {!isVendorProfile && <RightRail vendors={recommendedVendors} />}
        </div>
      </div>

      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
    </div>
  );
}

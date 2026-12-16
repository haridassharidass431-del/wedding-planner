"use client";

import { usePathname } from "next/navigation";
import type { AccountSessionSummary } from "@/types/domain";
import { Footer } from "./Footer";
import { LeftSidebar } from "./LeftSidebar";
import { MobileNav } from "./MobileNav";
import { MobileTopBar } from "./MobileTopBar";
import { RightRail } from "./RightRail";

export function AppShell({
  session,
  children,
}: {
  session: AccountSessionSummary;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isWorkspace = pathname.startsWith("/vendor") || pathname.startsWith("/admin");
  const isVendorProfile = pathname.startsWith("/vendors/");
  const isReelsRoute = pathname === "/reels";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAFAFA] text-[#1B1615]">
      <LeftSidebar session={session} />
      <MobileTopBar session={session} />

      <div className="lg:pl-[252px] xl:pl-[264px]">
        <div
          className={`mx-auto flex items-start gap-7 px-3.5 py-4 sm:px-6 lg:py-6 ${
            isWorkspace
              ? "max-w-[1600px]"
              : isReelsRoute
                ? "max-w-[440px] justify-center gap-0 px-0 py-0"
                : isVendorProfile
                ? "max-w-[960px] justify-center"
                : "max-w-[1040px] justify-center"
          }`}
        >
          <main
            className={`min-w-0 flex-1 pb-20 lg:pb-4 ${
              isWorkspace
                ? "max-w-none"
                : isReelsRoute
                  ? "max-w-[440px] pb-0"
                  : isVendorProfile
                  ? "max-w-[900px]"
                  : "max-w-[640px]"
            }`}
          >
            {children}
            {!isReelsRoute && <Footer />}
          </main>
          {!isVendorProfile && <RightRail />}
        </div>
      </div>

      <MobileNav />
    </div>
  );
}

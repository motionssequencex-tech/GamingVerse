"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Trophy, BarChart3, User } from "lucide-react";
import { SplashScreen } from "./SplashScreen";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Rewards", href: "/rewards", icon: Trophy, isCenter: true },
  { label: "Leaderboard", href: "/leaderboard", icon: BarChart3 },
  { label: "Profile", href: "/profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");
  const isAdminPage = pathname.startsWith("/admin");

  if (isAuthPage || isAdminPage) {
    return <div className="min-h-screen bg-[#171717] text-white">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#111111] flex justify-center">
      <SplashScreen />
      {/* Mobile-First App Frame (looks like a native mobile app on phone & desktop) */}
      <div className="w-full max-w-[430px] min-h-screen bg-[#171717] text-white relative shadow-2xl flex flex-col">
        {/* Main Scrollable App Content */}
        <main className="flex-1 px-4 pt-4 pb-28 overflow-y-auto">{children}</main>

        {/* Cream Torn-Paper Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 torn-paper-nav px-3 py-2 flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            if (item.isCenter) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="relative -top-4 flex flex-col items-center justify-center"
                  aria-label={item.label}
                >
                  <div
                    className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-4 border-[#171717] transition-transform active:scale-95 ${
                      active ? "bg-[#F4B91B]" : "bg-[#FFC928]"
                    }`}
                  >
                    <Icon className="w-6 h-6 text-[#191919]" />
                  </div>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5 py-1 px-2"
              >
                <div
                  className={`p-1.5 rounded-xl transition-colors ${
                    active ? "bg-[#FFC928] text-[#191919]" : "text-[#191919]/75"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? "text-[#191919]" : "text-[#191919]/75"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

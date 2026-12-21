"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Trophy,
  BarChart3,
  User,
  Gamepad2,
  Wallet,
  Bell,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Rewards", href: "/rewards", icon: Trophy, isCenter: true },
  { label: "Leaderboard", href: "/leaderboard", icon: BarChart3 },
  { label: "Profile", href: "/profile", icon: User },
];

const DESKTOP_EXTRA = [
  { label: "My Tournaments", href: "/my-tournaments", icon: Gamepad2 },
  { label: "Token Wallet", href: "/wallet", icon: Wallet },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Support", href: "/support", icon: HelpCircle },
  { label: "Admin Panel", href: "/admin", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");
  const isAdminPage = pathname.startsWith("/admin");

  if (isAuthPage || isAdminPage) {
    return <div className="min-h-screen bg-[#171717] text-white">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#171717] text-white flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#222222] border-r border-[#363636] p-5 z-40">
        <Link href="/" className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#FFC928] flex items-center justify-center text-[#191919] shadow-yellow">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">
              GameVerse
            </h1>
            <p className="text-xs text-[#A8A8A8] mt-1">Play. Grow. Win.</p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#FFC928] text-[#191919] shadow-yellow"
                    : "text-[#A8A8A8] hover:bg-[#292929] hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#363636] space-y-1.5">
            {DESKTOP_EXTRA.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? "bg-[#292929] text-[#FFC928]"
                      : "text-[#A8A8A8] hover:bg-[#292929] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation (Cream Torn-Paper Style) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 torn-paper-nav px-3 py-2 flex items-center justify-around">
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
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  ChevronRight,
  Gamepad2,
  HelpCircle,
  LogOut,
  Share2,
  Trophy,
} from "lucide-react";
import { DEMO_PROFILE } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/client";

const ACHIEVEMENTS = [
  { name: "First Victory", unlocked: true },
  { name: "Rising Star", unlocked: true },
  { name: "Tournament Champion", unlocked: true },
  { name: "Top 10 Player", unlocked: false },
  { name: "Pro Gamer", unlocked: false },
];

const MENU_LINKS = [
  { label: "My Tournaments", href: "/my-tournaments", icon: Gamepad2 },
  { label: "My Certificates", href: "/certificates", icon: Award },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Contact Support", href: "/support", icon: HelpCircle },
];

export default function ProfilePage() {
  const [user, setUser] = useState(DEMO_PROFILE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data: { user: authUser } }) => {
      if (authUser) {
        const meta = authUser.user_metadata || {};
        setUser((prev) => ({
          ...prev,
          id: authUser.id,
          full_name: meta.full_name || authUser.email?.split("@")[0] || prev.full_name,
          username: meta.username || authUser.email?.split("@")[0] || prev.username,
          email: authUser.email || prev.email,
        }));
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="bg-[#222222] border border-[#363636] rounded-3xl p-6 h-32" />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-[#292929] border border-[#363636] rounded-2xl h-20" />
          ))}
        </div>
      </div>
    );
  }

  const winRate =
    user.matches_played > 0
      ? Math.round((user.total_victories / user.matches_played) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-[#222222] border border-[#363636] rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-5">
        <img
          src={user.avatar_url || "/images/hero-banner.png"}
          alt={user.username}
          className="w-20 h-20 rounded-full object-cover border-2 border-[#FFC928]"
        />
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl font-bold text-white">{user.full_name}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFC928] text-[#191919]">
              Lvl {user.player_level}
            </span>
          </div>
          <p className="text-sm text-[#FFC928] font-semibold">@{user.username}</p>
          <p className="text-xs text-[#A8A8A8] mt-0.5">{user.email}</p>
        </div>
        <div className="bg-[#292929] px-4 py-2.5 rounded-2xl text-center border border-[#363636]">
          <p className="text-xs text-[#A8A8A8]">Rank</p>
          <p className="text-base font-bold text-[#FFC928]">{user.player_rank}</p>
        </div>
      </div>

      {/* Player Statistics */}
      <section>
        <h2 className="text-base font-bold text-white mb-3">Player Statistics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Tournaments", value: user.matches_played },
            { label: "Total Kills", value: user.total_kills },
            { label: "Total Points", value: user.total_points.toLocaleString() },
            { label: "Victories", value: user.total_victories },
            { label: "Win Rate", value: `${winRate}%` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#292929] border border-[#363636] rounded-2xl p-4 text-center"
            >
              <p className="text-lg font-extrabold text-white">{stat.value}</p>
              <p className="text-xs text-[#A8A8A8] mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements */}
      <section>
        <h2 className="text-base font-bold text-white mb-3">Achievements</h2>
        <div className="flex flex-wrap gap-2.5">
          {ACHIEVEMENTS.map((ach) => (
            <div
              key={ach.name}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                ach.unlocked
                  ? "bg-[#FFC928]/15 border-[#FFC928]/40 text-[#FFC928]"
                  : "bg-[#222222] border-[#363636] text-[#A8A8A8]"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{ach.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Referral Card */}
      <div className="torn-paper-card p-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#191919]/70">
            Refer &amp; Earn Tokens
          </p>
          <p className="text-lg font-extrabold text-[#191919] mt-0.5">{user.referral_code}</p>
        </div>
        <button className="bg-[#FFC928] text-[#191919] font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5">
          <Share2 className="w-4 h-4" />
          Share Code
        </button>
      </div>

      {/* Additional Sections */}
      <div className="bg-[#222222] border border-[#363636] rounded-3xl divide-y divide-[#363636]">
        {MENU_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between p-4 hover:bg-[#292929] transition-colors first:rounded-t-3xl last:rounded-b-3xl"
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-[#FFC928]" />
                <span className="text-sm font-semibold text-white">{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A8A8A8]" />
            </Link>
          );
        })}
        <Link
          href="/auth/login"
          className="flex items-center justify-between p-4 hover:bg-[#292929] transition-colors rounded-b-3xl text-[#FF5C5C]"
        >
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-semibold">Sign Out</span>
          </div>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  Gamepad2,
  ArrowRight,
  Flame,
  Calendar,
  Users,
  Shield,
  TrendingUp,
  Bell,
  Trophy,
  Megaphone,
} from "lucide-react";
import { DEMO_PROFILE, DEMO_TOURNAMENTS } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/client";
import type { Tournament } from "@/types/database";

export default function HomePage() {
  const [filter, setFilter] = useState<"ongoing" | "upcoming" | "ended">("ongoing");
  const [user, setUser] = useState(DEMO_PROFILE);
  const [tournaments, setTournaments] = useState<Tournament[]>(DEMO_TOURNAMENTS);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data: { user: authUser } }) => {
      if (!authUser) return;
      const meta = authUser.user_metadata || {};
      setUser((prev) => ({
        ...prev,
        id: authUser.id,
        full_name: meta.full_name || authUser.email?.split("@")[0] || prev.full_name,
        username: meta.username || authUser.email?.split("@")[0] || prev.username,
        email: authUser.email || prev.email,
      }));
    });

    supabase
      .from("tournaments")
      .select("*")
      .eq("is_published", true)
      .order("start_time", { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setTournaments(data as Tournament[]);
        }
      });
  }, []);

  const filteredTournaments = tournaments.filter((t) => t.status === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFF2D8] flex items-center justify-center text-[#191919] shadow-sm">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
              GameVerse
            </h1>
            <p className="text-xs text-[#A8A8A8] mt-0.5">Play. Grow. Win.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/explore"
            className="w-9 h-9 rounded-full bg-[#222222] border border-[#363636] flex items-center justify-center text-white hover:border-[#FFC928] transition-colors"
            aria-label="Search tournaments"
          >
            <Search className="w-4 h-4" />
          </Link>
          <Link
            href="/notifications"
            className="w-9 h-9 rounded-full bg-[#222222] border border-[#363636] flex items-center justify-center text-white hover:border-[#FFC928] transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-[#FFC928] absolute top-1.5 right-2" />
          </Link>
          <Link href="/profile">
            <img
              src={user.avatar_url || "/images/hero-banner.png"}
              alt={user.username}
              className="w-9 h-9 rounded-full object-cover border-2 border-[#FFC928]"
            />
          </Link>
        </div>
      </header>

      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden border border-[#363636] shadow-card h-48 sm:h-56"
      >
        <img
          src="/images/hero-banner.png"
          alt="Dream Play Win"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/80 via-[#171717]/30 to-transparent flex flex-col justify-center p-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFC928] mb-1">
            Season 4 Esports
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold italic tracking-tight text-white leading-none">
            DREAM
            <br />
            <span className="text-[#FFC928]">PLAY</span>
            <br />
            WIN
          </h2>
        </div>
      </motion.section>

      {/* Cream Torn-Paper Token Wallet Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="torn-paper-card p-5 flex items-center justify-between gap-4"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[#191919]/70">Your Tokens</p>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#FFC928] border-2 border-[#F4B91B] flex items-center justify-center text-[#191919] font-black text-xs">
                ★
              </div>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#191919]">
                {user.token_balance.toLocaleString()}
              </span>
            </div>

            <Link
              href="/wallet"
              className="bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs px-4 py-2 rounded-full inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <span>View Wallet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-[#F5E3C3] rounded-2xl px-3.5 py-2.5 text-center shrink-0">
          <TrendingUp className="w-4 h-4 text-[#F4B91B] mx-auto mb-0.5" />
          <p className="text-sm font-extrabold text-[#191919]">+250</p>
          <p className="text-[10px] font-semibold text-[#191919]/70">This Week</p>
        </div>
      </motion.section>

      {/* Explore Tournaments */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Explore Tournaments</h2>
          <Link
            href="/explore"
            className="text-xs font-semibold text-[#FFC928] inline-flex items-center gap-1 hover:underline"
          >
            <span>See All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {(["ongoing", "upcoming", "ended"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all flex items-center gap-1.5 ${
                  active
                    ? "bg-[#FFC928] text-[#191919] shadow-yellow"
                    : "bg-[#222222] text-[#A8A8A8] border border-[#363636] hover:text-white"
                }`}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#191919]" />}
                <span>{tab}</span>
              </button>
            );
          })}
        </div>

        {/* Tournament Cards */}
        <div className="space-y-3">
          {filteredTournaments.map((t) => (
            <div
              key={t.id}
              className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5 flex items-center gap-4 shadow-card"
            >
              <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                <img
                  src={t.banner_url || "/images/tournament-freefire.png"}
                  alt={t.title}
                  className="w-full h-full object-cover"
                />
                {t.status === "ongoing" && (
                  <span className="absolute bottom-1.5 left-1.5 bg-[#FF5C5C] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    • LIVE
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-white truncate">{t.title}</h3>
                {t.status === "ongoing" ? (
                  <p className="text-xs font-semibold text-[#FFC928] flex items-center gap-1 mt-0.5">
                    <Flame className="w-3.5 h-3.5" /> Live Now
                  </p>
                ) : (
                  <p className="text-xs text-[#A8A8A8] mt-0.5">{t.game}</p>
                )}
                <p className="text-xs text-[#A8A8A8] flex items-center gap-1.5 mt-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Today • 8:00 PM</span>
                </p>
                <p className="text-xs text-[#A8A8A8] flex items-center gap-1.5 mt-0.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>
                    {t.game_mode} • {t.map_name}
                  </span>
                </p>
              </div>

              <Link
                href={`/tournaments/${t.id}`}
                className="bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs px-5 py-2.5 rounded-xl shrink-0 transition-colors"
              >
                Join
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Your Progress */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Progress</h2>
          <Link
            href="/profile"
            className="text-xs font-semibold text-[#FFC928] inline-flex items-center gap-1 hover:underline"
          >
            <span>View Stats</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2 items-center text-center">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-10 h-10 rounded-xl bg-[#FFC928]/15 border border-[#FFC928]/40 flex items-center justify-center text-[#FFC928] shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{user.player_rank}</p>
                <p className="text-[11px] text-[#A8A8A8]">Rank</p>
              </div>
            </div>
            <div>
              <p className="text-base font-extrabold text-white">{user.matches_played}</p>
              <p className="text-[11px] text-[#A8A8A8]">Matches</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-white">
                {(user.total_points / 1000).toFixed(1)}K
              </p>
              <p className="text-[11px] text-[#A8A8A8]">Points</p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-[#171717] rounded-full overflow-hidden">
            <div className="h-full bg-[#FFC928] rounded-full w-[68%]" />
          </div>
        </div>
      </section>

      {/* Recent Winners & Latest Announcements */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-[#222222] border border-[#363636] rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FFC928]" />
            <h3 className="text-sm font-bold text-white">Recent Winners</h3>
          </div>
          <div className="flex items-center justify-between bg-[#292929] p-3 rounded-xl">
            <div className="flex items-center gap-3">
              <img
                src="/images/hero-banner.png"
                alt="Winner"
                className="w-9 h-9 rounded-full object-cover border border-[#FFC928]"
              />
              <div>
                <p className="text-xs font-bold text-white">@ShadowStriker</p>
                <p className="text-[11px] text-[#A8A8A8]">Free Fire Clash • 1st Place</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#35C98A]">+500 pts</span>
          </div>
        </div>

        <div className="bg-[#222222] border border-[#363636] rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#FFC928]" />
            <h3 className="text-sm font-bold text-white">Latest Announcements</h3>
          </div>
          <div className="bg-[#292929] p-3 rounded-xl">
            <p className="text-xs font-bold text-white">Season 4 Championship Live</p>
            <p className="text-[11px] text-[#A8A8A8] mt-1">
              Register for BGMI Erangel Pro Series before Dec 25.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

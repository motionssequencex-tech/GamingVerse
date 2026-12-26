"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Calendar, Users, Trophy } from "lucide-react";
import { DEMO_TOURNAMENTS } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/client";
import type { Tournament } from "@/types/database";

export default function ExplorePage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [gameFilter, setGameFilter] = useState<string>("all");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [tournaments, setTournaments] = useState<Tournament[]>(DEMO_TOURNAMENTS);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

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

  const filtered = tournaments.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.game.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesGame = gameFilter === "all" || t.game === gameFilter;
    const matchesMode = modeFilter === "all" || t.game_mode === modeFilter;
    return matchesSearch && matchesStatus && matchesGame && matchesMode;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Explore Tournaments</h1>
        <p className="text-sm text-[#A8A8A8]">
          Discover competitive esports events across your favorite mobile games.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#A8A8A8] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tournaments by name or game..."
          className="w-full bg-[#222222] border border-[#363636] rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#A8A8A8]/70 focus:outline-none focus:border-[#FFC928]"
        />
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {["all", "ongoing", "upcoming", "ended"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize ${
                statusFilter === s
                  ? "bg-[#FFC928] text-[#191919]"
                  : "bg-[#222222] text-[#A8A8A8] border border-[#363636]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "Free Fire", "BGMI", "Call of Duty Mobile"].map((g) => (
            <button
              key={g}
              onClick={() => setGameFilter(g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                gameFilter === g
                  ? "bg-[#FFF2D8] text-[#191919]"
                  : "bg-[#292929] text-[#A8A8A8]"
              }`}
            >
              {g === "all" ? "All Games" : g}
            </button>
          ))}

          {["all", "Solo", "Duo", "Squad"].map((m) => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                modeFilter === m
                  ? "bg-[#FFC928]/20 text-[#FFC928] border border-[#FFC928]/40"
                  : "bg-[#292929] text-[#A8A8A8]"
              }`}
            >
              {m === "all" ? "All Modes" : m}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((t) => (
          <div
            key={t.id}
            className="bg-[#292929] border border-[#363636] rounded-2xl overflow-hidden flex flex-col shadow-card"
          >
            <div className="relative h-36">
              <img
                src={t.banner_url || "/images/tournament-freefire.png"}
                alt={t.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 bg-[#171717]/85 text-[#FFC928] text-[11px] font-bold px-2.5 py-1 rounded-full uppercase">
                {t.status}
              </span>
              <span className="absolute top-3 right-3 bg-[#FFC928] text-[#191919] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <Trophy className="w-3 h-3" /> {t.prize_pool_tokens} Tokens
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p className="text-xs font-semibold text-[#FFC928]">{t.game}</p>
                <h3 className="text-base font-bold text-white mt-0.5">{t.title}</h3>
                <div className="flex items-center gap-4 text-xs text-[#A8A8A8] mt-2">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {t.game_mode} • {t.map_name}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {t.registered_count}/{t.max_participants}
                  </span>
                </div>
              </div>

              <Link
                href={`/tournaments/${t.id}`}
                className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs py-2.5 rounded-xl text-center transition-colors"
              >
                View &amp; Register
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Search, Trophy, Medal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface LeaderboardPlayer {
  rank: number;
  username: string;
  points: number;
  matches: number;
  victories: number;
  badge: string;
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<"Weekly" | "Monthly" | "All Time">("Weekly");
  const [search, setSearch] = useState("");
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase
      .from("profiles")
      .select("username, total_points, matches_played, total_victories, player_rank")
      .order("total_points", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!data) return;
        setPlayers(
          data.map((p, idx) => ({
            rank: idx + 1,
            username: p.username,
            points: p.total_points || 0,
            matches: p.matches_played || 0,
            victories: p.total_victories || 0,
            badge: p.player_rank || "Rookie",
          }))
        );
      });
  }, [period]);

  const filtered = players.filter((p) =>
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Leaderboard</h1>
        <p className="text-sm text-[#A8A8A8]">
          Top verified competitors ranked by tournament points and victories.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2">
        {(["Weekly", "Monthly", "All Time"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setPeriod(tab)}
            className={`px-4 py-2 rounded-full text-xs font-bold ${
              period === tab
                ? "bg-[#FFC928] text-[#191919]"
                : "bg-[#222222] text-[#A8A8A8] border border-[#363636]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#A8A8A8] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search player username..."
          className="w-full bg-[#222222] border border-[#363636] rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-[#A8A8A8]/70 focus:outline-none focus:border-[#FFC928]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#222222] border border-[#363636] rounded-3xl p-8 text-center">
          <Trophy className="w-8 h-8 text-[#FFC928] mx-auto mb-2" />
          <p className="text-sm font-bold text-white">No rankings yet</p>
          <p className="text-xs text-[#A8A8A8] mt-1">
            Play verified tournaments to appear on the live leaderboard!
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid grid-cols-3 gap-3">
            {filtered.slice(0, 3).map((p) => {
              const colors =
                p.rank === 1
                  ? "border-[#FFC928] bg-[#FFC928]/10 text-[#FFC928]"
                  : p.rank === 2
                  ? "border-slate-300/60 bg-slate-300/10 text-slate-200"
                  : "border-amber-600/60 bg-amber-600/10 text-amber-400";
              return (
                <div
                  key={p.rank}
                  className={`rounded-2xl border p-4 text-center space-y-1.5 ${colors}`}
                >
                  <Medal className="w-6 h-6 mx-auto" />
                  <p className="text-xs font-extrabold">#{p.rank}</p>
                  <p className="text-sm font-bold text-white truncate">@{p.username}</p>
                  <p className="text-xs font-bold">{p.points.toLocaleString()} pts</p>
                </div>
              );
            })}
          </div>

          {/* Full Rankings */}
          <div className="bg-[#222222] border border-[#363636] rounded-3xl divide-y divide-[#363636]">
            {filtered.map((p) => (
              <div key={p.rank} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="w-7 text-center text-sm font-extrabold text-[#FFC928]">
                    #{p.rank}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">@{p.username}</p>
                    <p className="text-[11px] text-[#A8A8A8]">
                      {p.matches} Matches • {p.victories} Wins • {p.badge}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-white flex items-center gap-1 justify-end">
                    <Trophy className="w-3.5 h-3.5 text-[#FFC928]" />
                    {p.points.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-[#A8A8A8]">Points</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Check, Copy, Gamepad2, KeyRound, Shield, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ScrimMatch {
  id: string;
  tournament_id: string;
  title: string;
  match_time: string;
  status: string;
  room_id: string | null;
  room_password: string | null;
  credentials_released: boolean;
  tournaments?: {
    title: string;
    game: string;
    game_mode: string;
    map_name: string;
    prize_pool_tokens: number;
    entry_fee_tokens: number;
  } | null;
}

export default function ScrimsPage() {
  const [matches, setMatches] = useState<ScrimMatch[]>([]);
  const [filter, setFilter] = useState<"all" | "live" | "scheduled" | "completed">("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase
      .from("matches")
      .select(
        "id, tournament_id, title, match_time, status, room_id, room_password, credentials_released, tournaments(title, game, game_mode, map_name, prize_pool_tokens, entry_fee_tokens)"
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setMatches(data as unknown as ScrimMatch[]);
        setLoading(false);
      });
  }, []);

  const copyText = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const filtered = matches.filter((m) => {
    if (filter === "all") return true;
    if (filter === "live") return m.status === "live" || m.status === "room_released";
    return m.status === filter;
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFC928]/15 text-[#FFC928] text-[10px] font-bold uppercase tracking-wider mb-1.5">
          <Shield className="w-3 h-3" /> Competitive Matches
        </div>
        <h1 className="text-2xl font-extrabold text-white">Scrims &amp; Matches</h1>
        <p className="text-sm text-[#A8A8A8]">
          Daily esports scrims, custom rooms, and verified match lobbies.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["all", "live", "scheduled", "completed"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-colors ${
              filter === tab
                ? "bg-[#FFC928] text-[#191919]"
                : "bg-[#222222] text-[#A8A8A8] border border-[#363636]"
            }`}
          >
            {tab === "live" ? "Live / Room Ready" : tab}
          </button>
        ))}
      </div>

      {/* Match List */}
      {loading ? (
        <div className="bg-[#222222] border border-[#363636] rounded-2xl p-6 text-center text-xs text-[#A8A8A8]">
          Loading live scrims...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#222222] border border-[#363636] rounded-3xl p-8 text-center">
          <Gamepad2 className="w-8 h-8 text-[#FFC928] mx-auto mb-2" />
          <p className="text-sm font-bold text-white">No scrims available right now</p>
          <p className="text-xs text-[#A8A8A8] mt-1">
            Admin can create matches &amp; release room details from the Admin Console.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="bg-[#222222] border border-[#363636] rounded-2xl p-4 space-y-3 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-[#FFC928] text-[#191919] text-[10px] font-extrabold uppercase">
                      {m.tournaments?.game || "Esports"}
                    </span>
                    <span className="text-[11px] text-[#A8A8A8]">
                      {m.tournaments?.game_mode || "Squad"} • {m.tournaments?.map_name || "Custom"}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1">{m.title}</h2>
                  <p className="text-xs text-[#A8A8A8] flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-[#FFC928]" />
                    {new Date(m.match_time).toLocaleString()}
                  </p>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-[#35C98A]/15 text-[#35C98A] text-[10px] font-bold uppercase shrink-0">
                  {m.status.replace("_", " ")}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs bg-[#292929] px-3 py-2 rounded-xl">
                <span className="text-[#FFC928] font-bold flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" />
                  {m.tournaments?.prize_pool_tokens?.toLocaleString() || 0} Tokens Prize
                </span>
                <span className="text-[#A8A8A8]">
                  Entry:{" "}
                  <strong className="text-white">
                    {!m.tournaments?.entry_fee_tokens
                      ? "Free"
                      : `${m.tournaments.entry_fee_tokens} Tokens`}
                  </strong>
                </span>
              </div>

              {m.credentials_released && m.room_id ? (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copyText(m.room_id || "", `${m.id}-id`)}
                    className="bg-[#292929] border border-[#FFC928]/40 rounded-xl p-2.5 flex items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-[10px] text-[#A8A8A8] flex items-center gap-1">
                        <KeyRound className="w-3 h-3" /> Room ID
                      </p>
                      <p className="text-xs font-extrabold text-white">{m.room_id}</p>
                    </div>
                    {copiedKey === `${m.id}-id` ? (
                      <Check className="w-3.5 h-3.5 text-[#35C98A]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#FFC928]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(m.room_password || "", `${m.id}-pw`)}
                    className="bg-[#292929] border border-[#FFC928]/40 rounded-xl p-2.5 flex items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-[10px] text-[#A8A8A8]">Password</p>
                      <p className="text-xs font-extrabold text-white">
                        {m.room_password || "—"}
                      </p>
                    </div>
                    {copiedKey === `${m.id}-pw` ? (
                      <Check className="w-3.5 h-3.5 text-[#35C98A]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#FFC928]" />
                    )}
                  </button>
                </div>
              ) : (
                <Link
                  href={`/tournaments/${m.tournament_id}`}
                  className="block w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs py-2.5 rounded-xl text-center"
                >
                  View Tournament &amp; Join
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

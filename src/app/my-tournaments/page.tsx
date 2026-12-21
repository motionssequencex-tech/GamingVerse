"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Copy, Check, KeyRound, Calendar, Gamepad2 } from "lucide-react";
import { DEMO_MATCHES, DEMO_TOURNAMENTS } from "@/lib/demo-data";

export default function MyTournamentsPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const match = DEMO_MATCHES[0];
  const tournament = DEMO_TOURNAMENTS[0];

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">My Tournaments</h1>
        <p className="text-sm text-[#A8A8A8]">
          Track your registered matches, room credentials, and verified results.
        </p>
      </div>

      {/* Active Match Room Credentials */}
      <div className="bg-[#222222] border border-[#FFC928]/40 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFC928]">
              Room Details Released
            </span>
            <h2 className="text-lg font-bold text-white">{match.tournament_name}</h2>
            <p className="text-xs text-[#A8A8A8]">{match.title} • {match.match_time}</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#35C98A]/15 text-[#35C98A] text-xs font-bold">
            Approved
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#A8A8A8] flex items-center gap-1">
                <KeyRound className="w-3 h-3" /> Room ID
              </p>
              <p className="text-base font-extrabold text-white mt-0.5">{match.room_id}</p>
            </div>
            <button
              onClick={() => copyText(match.room_id || "", "id")}
              className="p-2 rounded-xl bg-[#222222] text-[#FFC928] hover:bg-[#363636]"
              aria-label="Copy Room ID"
            >
              {copied === "id" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#A8A8A8]">Room Password</p>
              <p className="text-base font-extrabold text-white mt-0.5">{match.room_password}</p>
            </div>
            <button
              onClick={() => copyText(match.room_password || "", "pw")}
              className="p-2 rounded-xl bg-[#222222] text-[#FFC928] hover:bg-[#363636]"
              aria-label="Copy Room Password"
            >
              {copied === "pw" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <p className="text-xs text-[#A8A8A8] bg-[#171717] p-3 rounded-xl">
          Instructions: {match.instructions}
        </p>
      </div>

      {/* Registered List */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-white">Registered Events</h3>
        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFC928]/15 text-[#FFC928] flex items-center justify-center">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{tournament.title}</p>
              <p className="text-xs text-[#A8A8A8] flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" /> {tournament.game_mode} • {tournament.map_name}
              </p>
            </div>
          </div>
          <Link
            href={`/tournaments/${tournament.id}`}
            className="text-xs font-bold text-[#FFC928] hover:underline"
          >
            Open Details
          </Link>
        </div>
      </div>
    </div>
  );
}

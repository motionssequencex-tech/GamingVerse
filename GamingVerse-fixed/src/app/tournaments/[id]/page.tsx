"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, ShieldAlert, Trophy, Users } from "lucide-react";
import { DEMO_TOURNAMENTS } from "@/lib/demo-data";

export default function TournamentDetailsPage() {
  const params = useParams();
  const tournament =
    DEMO_TOURNAMENTS.find((t) => t.id === params.id) || DEMO_TOURNAMENTS[0];
  const [registered, setRegistered] = useState(false);

  return (
    <div className="space-y-6">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#A8A8A8] hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explore
      </Link>

      {/* Banner */}
      <div className="relative h-52 sm:h-64 rounded-3xl overflow-hidden border border-[#363636]">
        <img
          src={tournament.banner_url || "/images/tournament-freefire.png"}
          alt={tournament.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/40 to-transparent flex flex-col justify-end p-6">
          <span className="text-xs font-bold uppercase text-[#FFC928]">{tournament.game}</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{tournament.title}</h1>
        </div>
      </div>

      {/* Key Info */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5">
          <p className="text-[11px] text-[#A8A8A8]">Mode &amp; Format</p>
          <p className="text-sm font-bold text-white mt-0.5">
            {tournament.game_mode} • {tournament.tournament_format}
          </p>
        </div>
        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5">
          <p className="text-[11px] text-[#A8A8A8] flex items-center gap-1">
            <MapPin className="w-3 h-3" /> Map
          </p>
          <p className="text-sm font-bold text-white mt-0.5">{tournament.map_name}</p>
        </div>
        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5">
          <p className="text-[11px] text-[#A8A8A8] flex items-center gap-1">
            <Users className="w-3 h-3" /> Slots
          </p>
          <p className="text-sm font-bold text-white mt-0.5">
            {tournament.registered_count} / {tournament.max_participants}
          </p>
        </div>
        <div className="bg-[#292929] border border-[#363636] rounded-2xl p-3.5">
          <p className="text-[11px] text-[#A8A8A8] flex items-center gap-1">
            <Trophy className="w-3 h-3" /> Prize Pool
          </p>
          <p className="text-sm font-bold text-[#FFC928] mt-0.5">
            {tournament.prize_pool_tokens} Tokens
          </p>
        </div>
      </div>

      {/* Registration CTA */}
      <div className="bg-[#222222] border border-[#363636] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#FFC928]" />
            Registration {tournament.status === "ended" ? "Closed" : "Open"}
          </p>
          <p className="text-xs text-[#A8A8A8] mt-0.5">
            Entry Fee: {tournament.entry_fee_tokens === 0 ? "Free" : `${tournament.entry_fee_tokens} Tokens`}
          </p>
        </div>

        {registered ? (
          <div className="flex items-center gap-2 text-[#35C98A] font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Registered! View in My Tournaments</span>
          </div>
        ) : (
          <button
            disabled={tournament.status === "ended"}
            onClick={() => setRegistered(true)}
            className="w-full sm:w-auto bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold px-8 py-3 rounded-xl text-sm disabled:opacity-50"
          >
            {tournament.status === "ended" ? "Tournament Ended" : "Register Now"}
          </button>
        )}
      </div>

      {/* Rules & Rewards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-[#222222] border border-[#363636] rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#FFC928]" /> Rules &amp; Fair Play
          </h2>
          <ul className="space-y-2 text-xs text-[#A8A8A8] list-disc pl-4">
            {tournament.rules.map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
            {tournament.fair_play_guidelines.map((g, idx) => (
              <li key={`fp-${idx}`}>{g}</li>
            ))}
          </ul>
        </div>

        <div className="bg-[#222222] border border-[#363636] rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FFC928]" /> Rewards Distribution
          </h2>
          <div className="space-y-2">
            {tournament.rewards_distribution.map((rw) => (
              <div
                key={rw.position}
                className="flex items-center justify-between bg-[#292929] px-3.5 py-2.5 rounded-xl text-xs"
              >
                <span className="font-bold text-white">{rw.position}</span>
                <span className="text-[#FFC928] font-bold">
                  {rw.tokens} Tokens • {rw.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

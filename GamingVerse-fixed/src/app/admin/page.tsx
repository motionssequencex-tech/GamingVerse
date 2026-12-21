"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Coins,
  Gamepad2,
  Gift,
  LayoutDashboard,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { DEMO_TOURNAMENTS } from "@/lib/demo-data";

type AdminTab = "overview" | "tournaments" | "tokens" | "redemptions";

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<AdminTab>("overview");

  return (
    <div className="min-h-screen bg-[#171717] text-white flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-[#222222] border-b md:border-b-0 md:border-r border-[#363636] p-5 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFC928] text-[#191919] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-white">GameVerse Admin</h1>
              <p className="text-[11px] text-[#FFC928]">Super Admin</p>
            </div>
          </div>
          <Link href="/" className="text-xs text-[#A8A8A8] hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> App
          </Link>
        </div>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "tournaments", label: "Tournaments", icon: Trophy },
            { id: "tokens", label: "Token Audit", icon: Coins },
            { id: "redemptions", label: "Redemptions", icon: Gift },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as AdminTab)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                  active
                    ? "bg-[#FFC928] text-[#191919]"
                    : "text-[#A8A8A8] hover:bg-[#292929] hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 p-6 max-w-6xl space-y-6">
        {tab === "overview" && (
          <>
            <h2 className="text-2xl font-extrabold text-white">Admin Overview</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Users", value: "1,482", icon: Users },
                { label: "Ongoing Tournaments", value: "3", icon: Gamepad2 },
                { label: "Total Registrations", value: "642", icon: Trophy },
                { label: "Pending Redemptions", value: "7", icon: Gift },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-[#222222] border border-[#363636] rounded-2xl p-4 space-y-2"
                  >
                    <Icon className="w-5 h-5 text-[#FFC928]" />
                    <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                    <p className="text-xs text-[#A8A8A8]">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "tournaments" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-white">Tournament Management</h2>
              <button className="bg-[#FFC928] text-[#191919] font-bold text-xs px-4 py-2.5 rounded-xl">
                + Create Tournament
              </button>
            </div>
            <div className="bg-[#222222] border border-[#363636] rounded-2xl divide-y divide-[#363636]">
              {DEMO_TOURNAMENTS.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{t.title}</p>
                    <p className="text-xs text-[#A8A8A8]">
                      {t.game} • {t.game_mode} • {t.registered_count}/{t.max_participants}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-[#FFC928]/15 text-[#FFC928]">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "tokens" && (
          <div className="bg-[#222222] border border-[#363636] rounded-2xl p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-white">Token Management &amp; Audit</h2>
            <p className="text-xs text-[#A8A8A8]">
              Every manual token award or deduction requires a mandatory reason and creates an immutable audit_logs entry.
            </p>
          </div>
        )}

        {tab === "redemptions" && (
          <div className="bg-[#222222] border border-[#363636] rounded-2xl p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-white">Redemption Requests</h2>
            <p className="text-xs text-[#A8A8A8]">
              Review pending reward redemptions, approve or reject with reason, and mark fulfilled.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

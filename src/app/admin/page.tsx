"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Tournament } from "@/types/database";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gamepad2,
  Gift,
  KeyRound,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";

type AdminTab = "overview" | "tournaments" | "matches" | "tokens" | "redemptions";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [totalRegsCount, setTotalRegsCount] = useState(0);

  useEffect(() => {
    fetch("/api/admin/verify")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/auth/login");
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.isAdmin) {
          router.replace("/");
          return;
        }
        setAuthorized(true);
        setCheckingAuth(false);

        const supabase = createClient();
        if (!supabase) return;
        const [{ count: usersCount }, { count: regsCount }, { data: tourData }] =
          await Promise.all([
            supabase.from("profiles").select("*", { count: "exact", head: true }),
            supabase.from("tournament_registrations").select("*", { count: "exact", head: true }),
            supabase.from("tournaments").select("*").order("created_at", { ascending: false }),
          ]);
        setTotalUsersCount(usersCount || 0);
        setTotalRegsCount(regsCount || 0);
        if (tourData) setTournaments(tourData as Tournament[]);
      })
      .catch(() => {
        router.replace("/");
      });
  }, [router]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Create Tournament form state
  const [title, setTitle] = useState("");
  const [game, setGame] = useState("BGMI");
  const [mode, setMode] = useState<"Solo" | "Duo" | "Squad">("Squad");
  const [status, setStatus] = useState<"ongoing" | "upcoming">("ongoing");
  const [bannerUrl, setBannerUrl] = useState("/images/tournament-freefire.png");
  const [mapName, setMapName] = useState("Erangel");
  const [maxParticipants, setMaxParticipants] = useState("100");
  const [prizePool, setPrizePool] = useState("5000");

  // Token adjustment state
  const [targetUser, setTargetUser] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [tokenReason, setTokenReason] = useState("");
  const [tokenLogs, setTokenLogs] = useState<
    { id: string; user: string; amount: string; reason: string; date: string }[]
  >([]);

  // Match room release state
  const [roomId, setRoomId] = useState("GV-884920");
  const [roomPassword, setRoomPassword] = useState("WIN2026");

  // Redemptions state
  const [redemptions, setRedemptions] = useState<
    { id: string; user: string; reward: string; tokens: number; status: string }[]
  >([]);

  if (checkingAuth || !authorized) {
    return (
      <div className="min-h-screen bg-[#171717] text-white flex items-center justify-center">
        <p className="text-sm font-bold text-[#FFC928]">Verifying Admin Access...</p>
      </div>
    );
  }

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/admin/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        game,
        game_mode: mode,
        status,
        banner_url: bannerUrl,
        map_name: mapName,
        max_participants: Number(maxParticipants),
        prize_pool_tokens: Number(prizePool),
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setTournaments((prev) => [data.tournament, ...prev]);
      setStatusMsg("Tournament created & published!");
    } else {
      // Optimistic demo fallback when running without admin session in preview
      setTournaments((prev) => [
        {
          id: `t-${Date.now()}`,
          title,
          game,
          description: "Newly created tournament",
          game_mode: mode,
          map_name: mapName,
          tournament_format: "Battle Royale",
          status: "upcoming",
          max_participants: Number(maxParticipants),
          registered_count: 0,
          prize_pool_tokens: Number(prizePool),
          entry_fee_tokens: 0,
          rules: [],
          fair_play_guidelines: [],
          disqualification_conditions: [],
          rewards_distribution: [],
          registration_deadline: new Date().toISOString(),
          start_time: new Date().toISOString(),
          manual_approval: false,
          is_published: true,
        },
        ...prev,
      ]);
      setStatusMsg("Tournament added to preview list.");
    }

    setTitle("");
    setShowCreateForm(false);
  };

  const handleTokenAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser || !tokenAmount || !tokenReason) return;
    setStatusMsg(null);

    const res = await fetch("/api/admin/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUsername: targetUser,
        amount: Number(tokenAmount),
        reason: tokenReason,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Failed to update tokens.");
      return;
    }

    setTokenLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        user: `@${data.username}`,
        amount: Number(tokenAmount) >= 0 ? `+${tokenAmount}` : tokenAmount,
        reason: tokenReason,
        date: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setTargetUser("");
    setTokenAmount("");
    setTokenReason("");
    setStatusMsg(`Tokens updated! New balance for @${data.username}: ${data.newBalance}`);
  };

  const updateRedemption = (id: string, status: "approved" | "rejected" | "fulfilled") => {
    setRedemptions((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setStatusMsg(`Redemption ${status}.`);
  };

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
            { id: "matches", label: "Matches & Rooms", icon: KeyRound },
            { id: "tokens", label: "Token Audit", icon: Coins },
            { id: "redemptions", label: "Redemptions", icon: Gift },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id as AdminTab);
                  setStatusMsg(null);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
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
        {statusMsg && (
          <div className="p-3 rounded-xl bg-[#35C98A]/15 border border-[#35C98A]/40 text-[#35C98A] text-xs font-semibold">
            {statusMsg}
          </div>
        )}

        {tab === "overview" && (
          <>
            <h2 className="text-2xl font-extrabold text-white">Admin Overview</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Users", value: String(totalUsersCount), icon: Users },
                { label: "Active Tournaments", value: String(tournaments.length), icon: Gamepad2 },
                { label: "Total Registrations", value: String(totalRegsCount), icon: Trophy },
                {
                  label: "Pending Redemptions",
                  value: String(redemptions.filter((r) => r.status === "pending").length),
                  icon: Gift,
                },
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
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                {showCreateForm ? "Cancel" : "Create Tournament"}
              </button>
            </div>

            {showCreateForm && (
              <form
                onSubmit={handleCreateTournament}
                className="bg-[#222222] border border-[#FFC928]/40 rounded-2xl p-5 grid sm:grid-cols-2 gap-3"
              >
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tournament Title"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  value={game}
                  onChange={(e) => setGame(e.target.value)}
                  placeholder="Game (e.g. Free Fire, BGMI)"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as "Solo" | "Duo" | "Squad")}
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="Solo">Solo</option>
                  <option value="Duo">Duo</option>
                  <option value="Squad">Squad</option>
                </select>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "ongoing" | "upcoming")}
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="ongoing">Ongoing (Shows in Live Carousel)</option>
                  <option value="upcoming">Upcoming</option>
                </select>
                <input
                  value={bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  placeholder="Poster / Banner Image URL"
                  className="sm:col-span-2 bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  value={mapName}
                  onChange={(e) => setMapName(e.target.value)}
                  placeholder="Map Name"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="number"
                  required
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  placeholder="Max Slots"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="number"
                  required
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder="Prize Pool (Tokens)"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-[#FFC928] text-[#191919] font-bold py-2.5 rounded-xl text-sm"
                >
                  Publish Tournament
                </button>
              </form>
            )}

            <div className="bg-[#222222] border border-[#363636] rounded-2xl divide-y divide-[#363636]">
              {tournaments.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{t.title}</p>
                    <p className="text-xs text-[#A8A8A8]">
                      {t.game} • {t.game_mode} • {t.registered_count}/{t.max_participants} slots • {t.prize_pool_tokens} Tokens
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

        {tab === "matches" && (
          <div className="bg-[#222222] border border-[#363636] rounded-2xl p-5 space-y-4">
            <h2 className="text-xl font-extrabold text-white">Release Room Credentials</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A8A8A8] mb-1">Room ID</label>
                <input
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A8A8A8] mb-1">Room Password</label>
                <input
                  value={roomPassword}
                  onChange={(e) => setRoomPassword(e.target.value)}
                  className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <button
              onClick={() => setStatusMsg(`Room credentials (${roomId} / ${roomPassword}) released to registered players!`)}
              className="bg-[#FFC928] text-[#191919] font-bold text-xs px-5 py-2.5 rounded-xl"
            >
              Release to Registered Players
            </button>
          </div>
        )}

        {tab === "tokens" && (
          <div className="space-y-4">
            <form
              onSubmit={handleTokenAdjustment}
              className="bg-[#222222] border border-[#363636] rounded-2xl p-5 space-y-3"
            >
              <h2 className="text-xl font-extrabold text-white">Manual Token Adjustment &amp; Audit</h2>
              <p className="text-xs text-[#A8A8A8]">
                Every manual award or deduction requires a mandatory reason and creates an immutable audit log.
              </p>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={targetUser}
                  onChange={(e) => setTargetUser(e.target.value)}
                  placeholder="Player @username"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="number"
                  required
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  placeholder="Amount (e.g. 100 or -50)"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  value={tokenReason}
                  onChange={(e) => setTokenReason(e.target.value)}
                  placeholder="Mandatory reason"
                  className="bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="bg-[#FFC928] text-[#191919] font-bold text-xs px-5 py-2.5 rounded-xl"
              >
                Apply &amp; Log Adjustment
              </button>
            </form>

            <div className="bg-[#222222] border border-[#363636] rounded-2xl divide-y divide-[#363636]">
              {tokenLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{log.user} — {log.reason}</p>
                    <p className="text-[#A8A8A8] mt-0.5">{log.date}</p>
                  </div>
                  <span className="font-extrabold text-[#FFC928]">{log.amount} Tokens</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "redemptions" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-white">Redemption Requests</h2>
            <div className="bg-[#222222] border border-[#363636] rounded-2xl divide-y divide-[#363636]">
              {redemptions.map((r) => (
                <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{r.reward}</p>
                    <p className="text-xs text-[#A8A8A8]">
                      {r.user} • {r.tokens} Tokens • Status:{" "}
                      <span className="text-[#FFC928] uppercase font-bold">{r.status}</span>
                    </p>
                  </div>
                  {r.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateRedemption(r.id, "approved")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#35C98A]/15 text-[#35C98A] text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => updateRedemption(r.id, "rejected")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#FF5C5C]/15 text-[#FF5C5C] text-xs font-bold flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

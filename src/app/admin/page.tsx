"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Tournament } from "@/types/database";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Coins,
  Gift,
  History,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";

type AdminTab =
  | "overview"
  | "tournaments"
  | "matches"
  | "players"
  | "posters"
  | "carousel"
  | "tokens"
  | "redemptions"
  | "notifications"
  | "audit"
  | "settings";

interface PlayerRow {
  id: string;
  username: string;
  full_name: string;
  email: string;
  token_balance: number;
  is_restricted: boolean;
  player_rank: string;
}

interface TokenTxRow {
  id: string;
  amount: number;
  type: string;
  description: string;
  created_at: string;
  user_id: string;
}

interface RedemptionRow {
  id: string;
  user_id: string;
  tokens_spent: number;
  status: string;
  created_at: string;
}

interface AuditRow {
  id: string;
  action: string;
  reason: string | null;
  target_table: string;
  created_at: string;
}

interface MatchRow {
  id: string;
  tournament_id: string;
  title: string;
  match_time: string;
  status: string;
  room_id: string | null;
  room_password: string | null;
  credentials_released: boolean;
}

const PRESET_POSTERS = [
  { id: "p1", name: "Free Fire Clash", url: "/images/tournament-freefire.png" },
  { id: "p2", name: "Dream Play Win Hero", url: "/images/hero-banner.png" },
];

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tournaments", label: "Tournaments", icon: Trophy },
  { id: "matches", label: "Matches & Rooms", icon: KeyRound },
  { id: "players", label: "Players", icon: Users },
  { id: "posters", label: "Poster Library", icon: ImageIcon },
  { id: "carousel", label: "Carousel Manager", icon: Layers },
  { id: "tokens", label: "Token Ledger", icon: Coins },
  { id: "redemptions", label: "Redemptions", icon: Gift },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "audit", label: "Audit Log", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Real database state
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [tokenTxs, setTokenTxs] = useState<TokenTxRow[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [totalRegsCount, setTotalRegsCount] = useState(0);

  // Filters & forms
  const [playerSearch, setPlayerSearch] = useState("");
  const [tourTitle, setTourTitle] = useState("");
  const [tourGame, setTourGame] = useState("BGMI");
  const [tourMode, setTourMode] = useState<"Solo" | "Duo" | "Squad">("Squad");
  const [tourMap, setTourMap] = useState("Erangel");
  const [tourStatus, setTourStatus] = useState<"ongoing" | "upcoming" | "ended">("ongoing");
  const [tourSlots, setTourSlots] = useState("100");
  const [tourPrize, setTourPrize] = useState("5000");
  const [tourBanner, setTourBanner] = useState("/images/tournament-freefire.png");

  const [matchTournamentId, setMatchTournamentId] = useState("");
  const [matchTitle, setMatchTitle] = useState("");
  const [roomId, setRoomId] = useState("");
  const [roomPassword, setRoomPassword] = useState("");

  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifType, setNotifType] = useState("announcement");

  const [targetUser, setTargetUser] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [tokenReason, setTokenReason] = useState("");

  const [posters, setPosters] = useState(PRESET_POSTERS);
  const [newPosterName, setNewPosterName] = useState("");
  const [newPosterUrl, setNewPosterUrl] = useState("");

  const [redemptionFilter, setRedemptionFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [platformName, setPlatformName] = useState("GameVerse");
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  const loadAllData = async () => {
    const supabase = createClient();
    if (!supabase) return;

    const [tRes, mRes, pRes, rRes, txRes, redRes, audRes] = await Promise.all([
      supabase.from("tournaments").select("*").order("created_at", { ascending: false }),
      supabase.from("matches").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, username, full_name, email, token_balance, is_restricted, player_rank").order("created_at", { ascending: false }),
      supabase.from("tournament_registrations").select("*", { count: "exact", head: true }),
      supabase.from("token_transactions").select("id, amount, type, description, created_at, user_id").order("created_at", { ascending: false }).limit(25),
      supabase.from("redemption_requests").select("id, user_id, tokens_spent, status, created_at").order("created_at", { ascending: false }),
      supabase.from("audit_logs").select("id, action, reason, target_table, created_at").order("created_at", { ascending: false }).limit(30),
    ]);

    if (tRes.data) setTournaments(tRes.data as Tournament[]);
    if (mRes.data) setMatches(mRes.data as MatchRow[]);
    if (pRes.data) setPlayers(pRes.data as PlayerRow[]);
    setTotalRegsCount(rRes.count || 0);
    if (txRes.data) setTokenTxs(txRes.data as TokenTxRow[]);
    if (redRes.data) setRedemptions(redRes.data as RedemptionRow[]);
    if (audRes.data) setAuditLogs(audRes.data as AuditRow[]);
  };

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
        await loadAllData();
      })
      .catch(() => {
        router.replace("/");
      });
  }, [router]);

  const notify = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: tourTitle,
        game: tourGame,
        game_mode: tourMode,
        map_name: tourMap,
        status: tourStatus,
        banner_url: tourBanner,
        max_participants: Number(tourSlots),
        prize_pool_tokens: Number(tourPrize),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("err", data.error || "Failed to save tournament in Supabase.");
      return;
    }
    notify("ok", `Tournament "${tourTitle}" published live!`);
    setTourTitle("");
    await loadAllData();
  };

  const handleDeleteTournament = async (id: string, name: string) => {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("tournaments").delete().eq("id", id);
    if (error) {
      notify("err", error.message);
      return;
    }
    notify("ok", `Deleted tournament "${name}".`);
    await loadAllData();
  };

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase || !matchTournamentId) {
      notify("err", "Please select a tournament first.");
      return;
    }
    const { error } = await supabase.from("matches").insert({
      tournament_id: matchTournamentId,
      title: matchTitle || "Lobby Match #1",
      match_time: new Date().toISOString(),
      status: roomId ? "room_released" : "scheduled",
      room_id: roomId || null,
      room_password: roomPassword || null,
      credentials_released: Boolean(roomId),
    });
    if (error) {
      notify("err", error.message);
      return;
    }
    notify("ok", "Match & Room credentials saved!");
    setMatchTitle("");
    setRoomId("");
    setRoomPassword("");
    await loadAllData();
  };

  const handleBroadcastNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase || players.length === 0) {
      notify("err", "No players found to notify.");
      return;
    }
    const rows = players.map((p) => ({
      user_id: p.id,
      type: notifType,
      title: notifTitle,
      message: notifMessage,
      is_read: false,
    }));
    const { error } = await supabase.from("notifications").insert(rows);
    if (error) {
      notify("err", error.message);
      return;
    }
    notify("ok", `Notification sent to ${players.length} players!`);
    setNotifTitle("");
    setNotifMessage("");
  };

  const handleTokenAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    const numericAmount = Number(tokenAmount);
    if (!supabase || !targetUser || !numericAmount || !tokenReason) {
      notify("err", "Fill username/email, non-zero amount, and reason.");
      return;
    }
    const clean = targetUser.replace(/^@/, "").trim().toLowerCase();
    const found = players.find(
      (p) => p.username.toLowerCase() === clean || p.email.toLowerCase() === clean
    );
    if (!found) {
      notify("err", `Player "${clean}" not found in database.`);
      return;
    }
    const newBalance = Math.max(0, (found.token_balance || 0) + numericAmount);
    const { error: uErr } = await supabase
      .from("profiles")
      .update({ token_balance: newBalance })
      .eq("id", found.id);
    if (uErr) {
      notify("err", uErr.message);
      return;
    }
    await supabase.from("token_transactions").insert({
      user_id: found.id,
      amount: Math.abs(numericAmount),
      type: numericAmount >= 0 ? "credit" : "debit",
      category: "admin_adjustment",
      description: tokenReason,
      status: "completed",
    });
    notify("ok", `Updated @${found.username} — New Balance: ${newBalance} Tokens!`);
    setTargetUser("");
    setTokenAmount("");
    setTokenReason("");
    await loadAllData();
  };

  const handleAddPoster = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPosterName || !newPosterUrl) return;
    setPosters((prev) => [{ id: `p-${Date.now()}`, name: newPosterName, url: newPosterUrl }, ...prev]);
    setTourBanner(newPosterUrl);
    setNewPosterName("");
    setNewPosterUrl("");
    notify("ok", "Poster added & selected for Create Tournament!");
  };

  if (checkingAuth || !authorized) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center">
        <p className="text-sm font-bold text-[#FFCC27]">Verifying Admin Access...</p>
      </div>
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.id === tab);
  const filteredPlayers = players.filter(
    (p) =>
      p.username.toLowerCase().includes(playerSearch.toLowerCase()) ||
      p.email.toLowerCase().includes(playerSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-60 bg-[#1A1A1A] border-b md:border-b-0 md:border-r border-[#2B2B2B] flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FFCC27] text-[#141414] font-black flex items-center justify-center text-sm">
                G
              </div>
              <div>
                <h1 className="text-sm font-extrabold leading-none">GameVerse</h1>
                <p className="text-[9px] tracking-widest uppercase text-[#A8A8A8] mt-0.5">
                  Admin Console
                </p>
              </div>
            </div>
            <Link href="/" className="text-[11px] text-[#A8A8A8] hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> App
            </Link>
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#FFCC27] text-[#141414] font-bold"
                      : "text-[#A8A8A8] hover:bg-[#242424] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5 pt-4 mt-4 border-t border-[#2B2B2B] px-1">
          <div className="w-7 h-7 rounded-md bg-[#FFCC27]/20 text-[#FFCC27] text-[10px] font-black flex items-center justify-center">
            SA
          </div>
          <span className="text-xs font-semibold text-[#D4D4D4]">Super Admin</span>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-5 sm:p-7 max-w-6xl space-y-6">
        <div className="flex items-center justify-between border-b border-[#2B2B2B] pb-3">
          <p className="text-xs text-[#A8A8A8]">
            Workspace / <span className="text-white font-semibold">{activeNav?.label}</span>
          </p>
          <button
            onClick={loadAllData}
            className="text-[11px] font-semibold text-[#FFCC27] hover:underline"
          >
            Refresh Data
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold border ${
              statusMsg.type === "ok"
                ? "bg-[#35C98A]/15 border-[#35C98A]/40 text-[#35C98A]"
                : "bg-[#FF5C5C]/15 border-[#FF5C5C]/40 text-[#FF5C5C]"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* 01 / OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold">Admin Overview</h2>
              <p className="text-xs text-[#A8A8A8] mt-1">
                Live tournament operations and player activity
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                { label: "Total players", value: players.length },
                { label: "Active tournaments", value: tournaments.length },
                { label: "Registrations", value: totalRegsCount },
                {
                  label: "Pending requests",
                  value: redemptions.filter((r) => r.status === "pending").length,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4"
                >
                  <p className="text-[11px] text-[#A8A8A8]">{stat.label}</p>
                  <p className="text-2xl font-extrabold text-white mt-1.5">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-[#2D2510] to-[#1C1C1C] border border-[#FFCC27]/30 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#FFCC27]">
                  Tournament Control
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  Schedule your next event
                </h3>
              </div>
              <button
                onClick={() => setTab("tournaments")}
                className="bg-[#FFCC27] hover:bg-[#F4B91B] text-[#141414] font-bold text-xs px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Create tournament
              </button>
            </div>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Recent tournaments</h3>
              {tournaments.length === 0 ? (
                <p className="text-xs text-[#A8A8A8]">No tournaments created yet.</p>
              ) : (
                <div className="divide-y divide-[#2B2B2B]">
                  {tournaments.slice(0, 5).map((t) => (
                    <div key={t.id} className="py-3 flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{t.title}</span>
                      <span className="text-[#A8A8A8]">{t.game} • {t.game_mode}</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#FFCC27]/15 text-[#FFCC27] font-bold capitalize">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 02 / TOURNAMENTS */}
        {tab === "tournaments" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-extrabold">Tournament Management</h2>

            <form
              onSubmit={handleCreateTournament}
              className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-5 space-y-4"
            >
              <h3 className="text-sm font-bold text-white">Create tournament</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={tourTitle}
                  onChange={(e) => setTourTitle(e.target.value)}
                  placeholder="Tournament name"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={tourGame}
                  onChange={(e) => setTourGame(e.target.value)}
                  placeholder="Game (e.g. BGMI, Free Fire)"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <select
                  value={tourMode}
                  onChange={(e) => setTourMode(e.target.value as "Solo" | "Duo" | "Squad")}
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="Solo">Solo</option>
                  <option value="Duo">Duo</option>
                  <option value="Squad">Squad</option>
                </select>
                <input
                  required
                  value={tourMap}
                  onChange={(e) => setTourMap(e.target.value)}
                  placeholder="Map (e.g. Erangel)"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  required
                  value={tourSlots}
                  onChange={(e) => setTourSlots(e.target.value)}
                  placeholder="Max slots"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  required
                  value={tourPrize}
                  onChange={(e) => setTourPrize(e.target.value)}
                  placeholder="Prize tokens"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <select
                  value={tourStatus}
                  onChange={(e) => setTourStatus(e.target.value as "ongoing" | "upcoming" | "ended")}
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="ongoing">Ongoing (Live Carousel)</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="ended">Ended</option>
                </select>
                <input
                  value={tourBanner}
                  onChange={(e) => setTourBanner(e.target.value)}
                  placeholder="Poster URL"
                  className="sm:col-span-2 bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab("posters")}
                  className="bg-[#2B2512] border border-[#FFCC27]/30 text-[#FFCC27] font-semibold text-xs px-3.5 py-2 rounded-lg"
                >
                  + Choose from Poster Library
                </button>
                <button
                  type="submit"
                  className="bg-[#FFCC27] hover:bg-[#F4B91B] text-[#141414] font-bold text-xs px-5 py-2 rounded-lg"
                >
                  Publish Tournament
                </button>
              </div>
            </form>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">All tournaments ({tournaments.length})</h3>
              <div className="divide-y divide-[#2B2B2B]">
                {tournaments.map((t) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={t.banner_url || "/images/tournament-freefire.png"}
                        alt={t.title}
                        className="w-10 h-10 rounded-lg object-cover border border-[#333333]"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{t.title}</p>
                        <p className="text-[11px] text-[#A8A8A8]">
                          {t.game} • {t.game_mode} • {t.max_participants} slots • {t.prize_pool_tokens} Tokens
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#FFCC27]/15 text-[#FFCC27] text-[10px] font-bold uppercase">
                        {t.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteTournament(t.id, t.title)}
                        className="p-1.5 rounded-lg bg-[#FF5C5C]/15 text-[#FF5C5C] hover:bg-[#FF5C5C]/25"
                        title="Delete tournament"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 03 / MATCHES & ROOMS */}
        {tab === "matches" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Matches &amp; Rooms</h2>
            <form onSubmit={handleCreateMatch} className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">Create match &amp; release room details</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  required
                  value={matchTournamentId}
                  onChange={(e) => setMatchTournamentId(e.target.value)}
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2.5 text-xs text-white"
                >
                  <option value="">Select tournament...</option>
                  {tournaments.map((t) => (
                    <option key={t.id} value={t.id}>{t.title} ({t.game})</option>
                  ))}
                </select>
                <input
                  required
                  value={matchTitle}
                  onChange={(e) => setMatchTitle(e.target.value)}
                  placeholder="Match title (e.g. Match #1 Finals)"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2.5 text-xs text-white"
                />
                <input
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Room ID"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2.5 text-xs text-white"
                />
                <input
                  value={roomPassword}
                  onChange={(e) => setRoomPassword(e.target.value)}
                  placeholder="Room password"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2.5 text-xs text-white"
                />
              </div>
              <button type="submit" className="bg-[#FFCC27] text-[#141414] font-bold text-xs px-4 py-2 rounded-lg">
                Save match &amp; release room
              </button>
            </form>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-white">Created matches ({matches.length})</h3>
              {matches.length === 0 ? (
                <p className="text-xs text-[#A8A8A8]">No matches created yet.</p>
              ) : (
                matches.map((m) => (
                  <div key={m.id} className="py-3 border-b border-[#2B2B2B] last:border-0 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{m.title}</p>
                      <p className="text-[#A8A8A8]">Room ID: {m.room_id || "—"} • Pass: {m.room_password || "—"}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[#FFCC27]/15 text-[#FFCC27] font-bold uppercase text-[10px]">
                      {m.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 04 / PLAYERS */}
        {tab === "players" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Player Management</h2>
            <div className="relative">
              <Search className="w-4 h-4 text-[#A8A8A8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                placeholder="Search by player username or email..."
                className="w-full bg-[#1C1C1C] border border-[#2B2B2B] rounded-lg pl-9 pr-3 py-2.5 text-xs text-white"
              />
            </div>
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl divide-y divide-[#2B2B2B]">
              {filteredPlayers.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between text-xs gap-3">
                  <div>
                    <p className="font-bold text-white">@{p.username} ({p.full_name})</p>
                    <p className="text-[#A8A8A8]">{p.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#FFCC27]">{p.token_balance} Tokens</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#35C98A]/15 text-[#35C98A] font-bold">
                      {p.is_restricted ? "Restricted" : "Active"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 05 / POSTER LIBRARY */}
        {tab === "posters" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Poster Library</h2>
            <form onSubmit={handleAddPoster} className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 grid sm:grid-cols-3 gap-3">
              <input
                required
                value={newPosterName}
                onChange={(e) => setNewPosterName(e.target.value)}
                placeholder="Poster name"
                className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
              />
              <input
                required
                value={newPosterUrl}
                onChange={(e) => setNewPosterUrl(e.target.value)}
                placeholder="Image URL (https://...)"
                className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="bg-[#FFCC27] text-[#141414] font-bold text-xs rounded-lg px-4 py-2">
                + Add Poster
              </button>
            </form>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {posters.map((p) => (
                <div key={p.id} className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl overflow-hidden">
                  <img src={p.url} alt={p.name} className="w-full h-32 object-cover" />
                  <div className="p-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">{p.name}</span>
                    <button
                      onClick={() => {
                        setTourBanner(p.url);
                        setTab("tournaments");
                        notify("ok", `Selected "${p.name}" poster!`);
                      }}
                      className="text-[10px] font-bold text-[#FFCC27] hover:underline shrink-0"
                    >
                      Use →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 06 / CAROUSEL MANAGER */}
        {tab === "carousel" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold">Carousel Manager</h2>
            <p className="text-xs text-[#A8A8A8]">
              Any tournament with status <strong className="text-[#FFCC27]">Ongoing</strong> automatically appears inside the Home page horizontal carousel.
            </p>
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl divide-y divide-[#2B2B2B]">
              {tournaments.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={t.banner_url || "/images/tournament-freefire.png"} alt={t.title} className="w-12 h-12 rounded-lg object-cover" />
                    <div>
                      <p className="text-xs font-bold text-white">{t.title}</p>
                      <p className="text-[11px] text-[#A8A8A8]">{t.prize_pool_tokens} Tokens • {t.status}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#35C98A]">
                    {t.status === "ongoing" ? "Live on Carousel" : "Hidden"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 07 / TOKEN LEDGER */}
        {tab === "tokens" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Token Ledger</h2>
            <form
              onSubmit={handleTokenAdjustment}
              className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-white">Manual token adjustment</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={targetUser}
                  onChange={(e) => setTargetUser(e.target.value)}
                  placeholder="Player username or email"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  type="number"
                  required
                  value={tokenAmount}
                  onChange={(e) => setTokenAmount(e.target.value)}
                  placeholder="Amount (e.g. 500 or -100)"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={tokenReason}
                  onChange={(e) => setTokenReason(e.target.value)}
                  placeholder="Reason"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <button type="submit" className="bg-[#FFCC27] text-[#141414] font-bold text-xs px-4 py-2 rounded-lg">
                Apply adjustment
              </button>
            </form>

            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-white">Transaction history</h3>
              {tokenTxs.length === 0 ? (
                <p className="text-xs text-[#A8A8A8]">No transactions yet.</p>
              ) : (
                tokenTxs.map((tx) => (
                  <div key={tx.id} className="py-2.5 border-b border-[#2B2B2B] last:border-0 flex items-center justify-between text-xs">
                    <span className="text-white">{tx.description}</span>
                    <span className={tx.type === "credit" ? "font-bold text-[#35C98A]" : "font-bold text-[#FF5C5C]"}>
                      {tx.type === "credit" ? `+${tx.amount}` : `-${tx.amount}`}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 08 / REDEMPTIONS */}
        {tab === "redemptions" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold">Redemption Requests</h2>
            <div className="flex gap-2">
              {(["pending", "approved", "rejected"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setRedemptionFilter(s)}
                  className={`px-3 py-1 rounded-md text-xs font-bold capitalize ${
                    redemptionFilter === s ? "bg-[#FFCC27] text-[#141414]" : "bg-[#1C1C1C] text-[#A8A8A8]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-3">
              {redemptions.filter((r) => r.status === redemptionFilter).length === 0 ? (
                <p className="text-xs text-[#A8A8A8]">No {redemptionFilter} requests.</p>
              ) : (
                redemptions
                  .filter((r) => r.status === redemptionFilter)
                  .map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs border-b border-[#2B2B2B] pb-3 last:border-0">
                      <span>{r.tokens_spent} Tokens</span>
                      <div className="flex gap-2">
                        <button className="px-3 py-1 rounded bg-[#35C98A]/15 text-[#35C98A] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Approve
                        </button>
                        <button className="px-3 py-1 rounded bg-[#FF5C5C]/15 text-[#FF5C5C] font-bold flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* 09 / NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Notifications</h2>
            <form onSubmit={handleBroadcastNotification} className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">Send broadcast notification</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="Notification title"
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value)}
                  className="bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="announcement">Announcement</option>
                  <option value="room_credentials">Room Credentials</option>
                  <option value="reminder">Tournament Reminder</option>
                  <option value="results">Results Published</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={notifMessage}
                onChange={(e) => setNotifMessage(e.target.value)}
                placeholder="Write notification message for all players..."
                className="w-full bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="bg-[#FFCC27] text-[#141414] font-bold text-xs px-4 py-2 rounded-lg inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Send to all players ({players.length})
              </button>
            </form>
          </div>
        )}

        {/* 10 / AUDIT LOG */}
        {tab === "audit" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold">Audit Log</h2>
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-4 space-y-2">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-[#A8A8A8]">No admin activity logged yet.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="py-2.5 border-b border-[#2B2B2B] last:border-0 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{log.action}</p>
                      <p className="text-[#A8A8A8]">{log.reason || log.target_table}</p>
                    </div>
                    <span className="text-[#FFCC27]">{new Date(log.created_at).toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 11 / SETTINGS */}
        {tab === "settings" && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Platform Settings</h2>
            <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-xl p-5 space-y-3">
              <div>
                <label className="block text-[11px] text-[#A8A8A8] mb-1">Platform name</label>
                <input
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  className="w-full max-w-sm bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#A8A8A8] mb-1">Default timezone</label>
                <input
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full max-w-sm bg-[#252525] border border-[#333333] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                onClick={() => notify("ok", "Platform preferences saved!")}
                className="bg-[#FFCC27] text-[#141414] font-bold text-xs px-4 py-2 rounded-lg"
              >
                Save changes
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { DEMO_NOTIFICATIONS } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/client";
import type { NotificationItem } from "@/types/database";

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);

      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (data && data.length > 0) {
            setItems(data as NotificationItem[]);
          }
        });

      channel = supabase
        .channel("notifications-realtime")
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            setItems((prev) => [payload.new as NotificationItem, ...prev]);
          }
        )
        .subscribe();
    });

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    const supabase = createClient();
    if (supabase && userId) {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Notifications</h1>
          <p className="text-sm text-[#A8A8A8]">Real-time tournament &amp; wallet updates.</p>
        </div>
        <button
          onClick={markAllRead}
          className="text-xs font-bold text-[#FFC928] flex items-center gap-1.5 hover:underline"
        >
          <CheckCheck className="w-4 h-4" /> Mark all as read
        </button>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <Link
            key={n.id}
            href={n.link || "#"}
            className={`block rounded-2xl p-4 border transition-colors ${
              n.is_read
                ? "bg-[#222222] border-[#363636]"
                : "bg-[#292929] border-[#FFC928]/50"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFC928]/15 text-[#FFC928] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{n.title}</h3>
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#FFC928]" />}
                </div>
                <p className="text-xs text-[#A8A8A8] mt-1">{n.message}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

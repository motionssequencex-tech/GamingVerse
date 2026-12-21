"use client";

import React, { useState } from "react";
import { Gift, CheckCircle2 } from "lucide-react";
import { DEMO_PROFILE, DEMO_REWARDS } from "@/lib/demo-data";

export default function RewardsPage() {
  const [category, setCategory] = useState<string>("All");
  const [redeemedId, setRedeemedId] = useState<string | null>(null);
  const user = DEMO_PROFILE;

  const filtered = DEMO_REWARDS.filter(
    (r) => category === "All" || r.category === category
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Rewards Store</h1>
          <p className="text-sm text-[#A8A8A8]">
            Redeem your earned GameVerse Tokens for gift cards &amp; gear.
          </p>
        </div>
        <div className="bg-[#FFF2D8] text-[#191919] px-4 py-2 rounded-2xl font-extrabold text-sm">
          ★ {user.token_balance.toLocaleString()} Tokens
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {["All", "Gift Cards", "Gaming Accessories", "Digital Rewards"].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold ${
              category === cat
                ? "bg-[#FFC928] text-[#191919]"
                : "bg-[#222222] text-[#A8A8A8] border border-[#363636]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Rewards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((reward) => {
          const canAfford = user.token_balance >= reward.required_tokens;
          const isRedeemed = redeemedId === reward.id;
          return (
            <div
              key={reward.id}
              className="bg-[#292929] border border-[#363636] rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-card"
            >
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FFC928]/15 text-[#FFC928] flex items-center justify-center">
                  <Gift className="w-6 h-6" />
                </div>
                <span className="inline-block text-[11px] font-bold text-[#FFC928]">
                  {reward.category}
                </span>
                <h3 className="text-base font-bold text-white">{reward.name}</h3>
                <p className="text-xs text-[#A8A8A8]">{reward.description}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#363636]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A8A8A8]">Required</span>
                  <span className="font-extrabold text-[#FFC928]">
                    {reward.required_tokens} Tokens
                  </span>
                </div>

                {isRedeemed ? (
                  <div className="w-full py-2.5 rounded-xl bg-[#35C98A]/15 text-[#35C98A] text-xs font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Request Submitted (Pending)
                  </div>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => setRedeemedId(reward.id)}
                    className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold py-2.5 rounded-xl text-xs disabled:opacity-40 transition-colors"
                  >
                    {canAfford ? "Redeem Reward" : "Insufficient Tokens"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ShieldCheck, Trophy } from "lucide-react";
import { DEMO_PROFILE, DEMO_TRANSACTIONS } from "@/lib/demo-data";

export default function WalletPage() {
  const user = DEMO_PROFILE;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Token Wallet</h1>
        <p className="text-sm text-[#A8A8A8]">
          All token balances and transactions are verified server-side.
        </p>
      </div>

      {/* Cream Torn-Paper Wallet Overview */}
      <div className="torn-paper-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#191919]/70">
              Available Tokens
            </p>
            <p className="text-4xl font-extrabold text-[#191919] mt-1">
              {user.token_balance.toLocaleString()}
            </p>
          </div>
          <Link
            href="/rewards"
            className="bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold text-xs px-5 py-3 rounded-xl shadow-sm"
          >
            Redeem Rewards
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#191919]/15 text-center">
          <div>
            <p className="text-sm font-extrabold text-[#191919]">
              {user.lifetime_tokens_earned.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-[#191919]/70">Lifetime Earned</p>
          </div>
          <div>
            <p className="text-sm font-extrabold text-[#191919]">
              {user.total_tokens_redeemed.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-[#191919]/70">Total Redeemed</p>
          </div>
          <div>
            <p className="text-sm font-extrabold text-[#191919]">+250</p>
            <p className="text-[11px] font-semibold text-[#191919]/70">This Week</p>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="flex items-center gap-2.5 text-xs text-[#A8A8A8] bg-[#222222] border border-[#363636] rounded-2xl p-3.5">
        <ShieldCheck className="w-4 h-4 text-[#35C98A] shrink-0" />
        <span>Token balances are protected by database-level transactions and audit logs.</span>
      </div>

      {/* Transaction History */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-white">Transaction History</h2>
        <div className="bg-[#222222] border border-[#363636] rounded-3xl divide-y divide-[#363636]">
          {DEMO_TRANSACTIONS.map((tx) => (
            <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    tx.type === "credit"
                      ? "bg-[#35C98A]/15 text-[#35C98A]"
                      : "bg-[#FF5C5C]/15 text-[#FF5C5C]"
                  }`}
                >
                  {tx.type === "credit" ? (
                    <ArrowDownLeft className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{tx.description}</p>
                  <p className="text-[11px] text-[#A8A8A8]">
                    {new Date(tx.created_at).toLocaleDateString()} • {tx.status}
                  </p>
                </div>
              </div>

              <span
                className={`text-sm font-extrabold ${
                  tx.type === "credit" ? "text-[#35C98A]" : "text-[#FF5C5C]"
                }`}
              >
                {tx.type === "credit" ? `+${tx.amount}` : `-${tx.amount}`}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

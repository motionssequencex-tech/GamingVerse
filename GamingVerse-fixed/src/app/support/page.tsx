"use client";

import React, { useState } from "react";
import { HelpCircle, Send } from "lucide-react";
import { DEMO_TICKETS } from "@/lib/demo-data";

export default function SupportPage() {
  const [tickets, setTickets] = useState(DEMO_TICKETS);
  const [category, setCategory] = useState("Tournament Issue");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setTickets((prev) => [
      {
        id: `tik-${Date.now()}`,
        category,
        subject,
        description,
        status: "open",
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    setSubject("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Support Center</h1>
        <p className="text-sm text-[#A8A8A8]">
          Submit a ticket for tournament disputes, token issues, or account help.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#222222] border border-[#363636] rounded-3xl p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#FFC928]" /> New Support Ticket
        </h2>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            >
              <option>Tournament Issue</option>
              <option>Token &amp; Wallet</option>
              <option>Account &amp; Security</option>
              <option>Reward Redemption</option>
              <option>Bug Report</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide match ID, username, or details..."
            className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
          />
        </div>

        <button
          type="submit"
          className="bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold px-6 py-2.5 rounded-xl text-xs inline-flex items-center gap-2"
        >
          <Send className="w-3.5 h-3.5" /> Submit Ticket
        </button>
      </form>

      {/* Ticket History */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-white">Your Tickets</h3>
        {tickets.map((t) => (
          <div
            key={t.id}
            className="bg-[#292929] border border-[#363636] rounded-2xl p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-bold text-white">{t.subject}</p>
              <p className="text-xs text-[#A8A8A8] mt-0.5">{t.category}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-[#FFC928]/15 text-[#FFC928]">
              {t.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

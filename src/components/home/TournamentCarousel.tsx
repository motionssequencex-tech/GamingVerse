"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, PanInfo } from "framer-motion";
import { ArrowRight, Clock, Users, Shield } from "lucide-react";
import type { Tournament } from "@/types/database";

interface TournamentCarouselProps {
  tournaments: Tournament[];
}

export function TournamentCarousel({ tournaments }: TournamentCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const total = tournaments.length;

  useEffect(() => {
    if (activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  useEffect(() => {
    if (total <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4000);

    return () => clearInterval(timer);
  }, [total, isHovered]);

  if (total === 0) {
    return (
      <div className="bg-[#222222] border border-[#363636] rounded-2xl p-6 text-center">
        <p className="text-sm font-bold text-white">No tournaments in this category</p>
        <p className="text-xs text-[#A8A8A8] mt-1">
          Check Upcoming or Ended tabs, or create one from Admin!
        </p>
      </div>
    );
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (total <= 1) return;
    if (info.offset.x < -45 || info.velocity.x < -300) {
      setActiveIndex((prev) => (prev + 1) % total);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      setActiveIndex((prev) => (prev - 1 + total) % total);
    }
  };

  return (
    <div
      className="space-y-3 select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="overflow-hidden rounded-2xl">
        <motion.div
          className="flex cursor-grab active:cursor-grabbing"
          drag={total > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          animate={{ x: `-${activeIndex * 100}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          {tournaments.map((t) => (
            <div key={t.id} className="w-full shrink-0">
              <div className="relative bg-[#1F1F1F] border border-[#363636] rounded-2xl overflow-hidden shadow-card">
                <div className="relative flex min-h-[168px]">
                  <div className="relative w-32 sm:w-36 shrink-0">
                    <img
                      src={t.banner_url || "/images/tournament-freefire.png"}
                      alt={t.title}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#1F1F1F]/50 to-[#1F1F1F]" />
                  </div>

                  <div className="flex-1 p-3.5 pl-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-[#FFC928] text-[#191919] text-[10px] font-extrabold uppercase">
                            {t.game}
                          </span>
                          <span className="text-[11px] text-[#A8A8A8] truncate">
                            {t.game_mode} • {t.map_name}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-white truncate mt-1">
                          {t.title}
                        </h3>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-[#FFC928]/15 border border-[#FFC928]/40 flex items-center justify-center text-[#FFC928] shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 my-2">
                      <div>
                        <p className="text-xl font-extrabold text-[#FFC928] leading-none">
                          {t.prize_pool_tokens.toLocaleString()} Tokens
                        </p>
                        <p className="text-[10px] text-[#A8A8A8] mt-1">Prize Pool</p>
                      </div>

                      <span className="px-2.5 py-1 rounded-full bg-[#35C98A]/20 border border-[#35C98A]/40 text-[#35C98A] text-[10px] font-bold shrink-0">
                        {t.entry_fee_tokens === 0 ? "Free Entry" : `${t.entry_fee_tokens} Tokens`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#A8A8A8]">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#FFC928]" />
                        {t.registered_count}/{t.max_participants} Joined
                      </span>
                      <span className="flex items-center gap-1 capitalize">
                        <Clock className="w-3.5 h-3.5 text-[#FFC928]" />
                        {t.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-1">
                  <Link
                    href={`/tournaments/${t.id}`}
                    className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-extrabold text-xs py-2.5 rounded-full flex items-center justify-center gap-1.5 shadow-yellow transition-colors"
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {total > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {tournaments.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? "w-5 bg-[#FFC928]" : "w-1.5 bg-[#363636] hover:bg-[#A8A8A8]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

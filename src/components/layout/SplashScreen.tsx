"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2 } from "lucide-react";

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("gv_splash_shown");
    if (alreadyShown) {
      setVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("gv_splash_shown", "true");
    }, 1700);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] bg-[#171717] flex flex-col items-center justify-center px-6"
        >
          {/* Glowing Animated Emblem */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="relative mb-6"
          >
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.1, 0.35] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 rounded-3xl bg-[#FFC928] blur-2xl"
            />
            <div className="relative w-24 h-24 rounded-3xl bg-[#FFC928] text-[#191919] flex items-center justify-center shadow-[0_0_40px_rgba(255,201,40,0.45)]">
              <Gamepad2 className="w-12 h-12" />
            </div>
          </motion.div>

          {/* Brand Title */}
          <motion.h1
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="text-3xl font-extrabold tracking-tight text-white"
          >
            GAME<span className="text-[#FFC928]">VERSE</span>
          </motion.h1>

          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="text-xs font-semibold tracking-[0.25em] uppercase text-[#A8A8A8] mt-1.5"
          >
            Play. Grow. Win.
          </motion.p>

          {/* Smooth Yellow Progress Bar */}
          <div className="w-44 h-1.5 bg-[#292929] rounded-full overflow-hidden mt-8">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              className="h-full bg-[#FFC928] rounded-full"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

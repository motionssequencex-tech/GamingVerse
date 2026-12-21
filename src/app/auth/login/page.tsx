"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Gamepad2, Mail, Lock, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    if (!supabase) {
      // Demo mode fallback when Supabase env vars are not configured
      setTimeout(() => {
        setLoading(false);
        router.push("/");
      }, 500);
      return;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#171717] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#222222] border border-[#363636] rounded-3xl p-6 sm:p-8 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-[#FFC928] flex items-center justify-center text-[#191919]">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">GameVerse</h1>
            <p className="text-xs text-[#A8A8A8]">Play. Grow. Win.</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">Welcome Back</h2>
        <p className="text-sm text-[#A8A8A8] mb-6">
          Sign in to join tournaments and claim rewards.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FF5C5C]/15 border border-[#FF5C5C]/40 text-[#FF5C5C] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A8A8A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@gameverse.gg"
                className="w-full bg-[#292929] border border-[#363636] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-[#A8A8A8]/60 focus:outline-none focus:border-[#FFC928]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A8A8A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#292929] border border-[#363636] rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-[#A8A8A8]/60 focus:outline-none focus:border-[#FFC928]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A8A8A8] hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-[#A8A8A8] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#363636] bg-[#292929] text-[#FFC928]"
              />
              Remember me
            </label>
            <Link href="/auth/forgot-password" className="text-[#FFC928] hover:underline font-medium">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-yellow disabled:opacity-60"
          >
            <span>{loading ? "Signing in..." : "Login"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#A8A8A8] mt-6">
          New to GameVerse?{" "}
          <Link href="/auth/signup" className="text-[#FFC928] font-semibold hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

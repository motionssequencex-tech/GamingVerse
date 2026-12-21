"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gamepad2, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isUnder18 = () => {
    if (!dob) return false;
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age < 18;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      setError("Please accept the Terms & Conditions and Privacy Policy.");
      return;
    }
    if (isUnder18() && !guardianConsent) {
      setError("Players under 18 require parent/guardian consent.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setTimeout(() => {
        setLoading(false);
        router.push("/");
      }, 500);
      return;
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username,
          date_of_birth: dob,
          guardian_consent: isUnder18() ? guardianConsent : true,
        },
      },
    });

    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-[#171717] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md bg-[#222222] border border-[#363636] rounded-3xl p-6 sm:p-8 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-[#FFC928] flex items-center justify-center text-[#191919]">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Join GameVerse</h1>
            <p className="text-xs text-[#A8A8A8]">Create your competitive player profile</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FF5C5C]/15 border border-[#FF5C5C]/40 text-[#FF5C5C] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Sharma"
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ShadowStriker"
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="player@gameverse.gg"
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Date of Birth</label>
            <input
              type="date"
              required
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full bg-[#292929] border border-[#363636] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
            />
          </div>

          {isUnder18() && (
            <label className="flex items-start gap-2 text-xs text-[#FFC928] bg-[#FFC928]/10 p-3 rounded-xl">
              <input
                type="checkbox"
                checked={guardianConsent}
                onChange={(e) => setGuardianConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>I confirm I have parent/guardian consent to participate in GameVerse.</span>
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A8A8A8] mb-1">Confirm</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#292929] border border-[#363636] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#FFC928]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1 text-xs text-[#A8A8A8]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span>I accept the Terms and Conditions</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptPrivacy}
                onChange={(e) => setAcceptPrivacy(e.target.checked)}
              />
              <span>I accept the Privacy Policy</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FFC928] hover:bg-[#F4B91B] text-[#191919] font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-yellow mt-2"
          >
            <span>{loading ? "Creating Account..." : "Create Account"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#A8A8A8] mt-5">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-[#FFC928] font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

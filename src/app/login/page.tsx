"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Login failed. Please check your credentials.");
        setIsLoading(false);
        return;
      }

      // Successful login -> Redirect
      router.push(redirectPath);
      router.refresh();
    } catch (err) {
      console.error("Login request failed:", err);
      setErrorMessage("Unable to connect to authentication server. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f9fa] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-black selection:text-white">
      {/* Centered Executive Card */}
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-black/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
        {/* Simple & Elegant Dark Brand Side */}
        <div className="md:col-span-5 bg-[#0d0e12] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle soft ambient glow */}
          <div className="absolute -top-20 -left-20 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-56 h-56 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

          {/* Brand Identity */}
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFA400] to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <ShieldCheck className="w-5 h-5 text-black stroke-[2.5]" />
              </div>
              <div>
                <h2 className="font-bold text-sm tracking-wide text-white uppercase font-syne">
                  Panthar InfoHub
                </h2>
                <p className="text-[10px] text-white/50 tracking-wider">
                  Enterprise Portal
                </p>
              </div>
            </div>

            <div className="pt-8 sm:pt-12">
              <h1 className="text-xl sm:text-2xl font-bold font-syne text-white leading-tight">
                Executive Portal
              </h1>
              <p className="text-xs text-white/60 mt-2 leading-relaxed">
                Secure enterprise workspace for document generation and verification.
              </p>
            </div>
          </div>

          {/* Simple Bottom Security Status */}
          <div className="relative z-10 pt-6 flex items-center gap-2 text-[11px] text-white/45">
            <Lock className="w-3.5 h-3.5 text-[#FFA400]/80" />
            <span>Encrypted Session</span>
          </div>
        </div>

        {/* Clean, Minimalist Login Form */}
        <div className="md:col-span-7 p-7 sm:p-9 lg:p-10 flex flex-col justify-center bg-white">
          <div className="space-y-6 max-w-md mx-auto w-full">
            {/* Form Header */}
            <div>
              <h2 className="text-2xl font-bold font-syne text-black tracking-tight">
                Sign In
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Enter your credentials to access the workspace.
              </p>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-800 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Authentication Error</span>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 block">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="name@company.com"
                    className="w-full bg-[#fbfbfb] border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black focus:bg-white transition-colors font-medium shadow-xs"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-700 block">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-neutral-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="••••••••••••"
                    className="w-full bg-[#fbfbfb] border border-neutral-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black focus:bg-white transition-colors font-medium shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-neutral-400 hover:text-black transition-colors cursor-pointer"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded accent-black cursor-pointer"
                  />
                  <span className="text-xs text-neutral-600 font-medium">
                    Keep me signed in
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-3 px-4 rounded-xl bg-black text-white text-sm font-semibold hover:bg-neutral-900 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Enter Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

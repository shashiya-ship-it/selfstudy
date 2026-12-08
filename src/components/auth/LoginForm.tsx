
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  dark: boolean;
};

export default function LoginForm({ dark }: LoginFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fieldStyle = `flex items-center gap-3 rounded-xl border px-4 transition-all duration-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 ${
    dark
      ? "border-slate-600/70 bg-[#101F35] shadow-inner shadow-black/10"
      : "border-slate-300 bg-slate-100 shadow-inner shadow-slate-200/40"
  }`;

  const inputStyle = `w-full bg-transparent py-4 text-sm outline-none ${
    dark
      ? "text-white placeholder:text-slate-500"
      : "text-slate-900 placeholder:text-slate-400"
  }`;

  const labelStyle = `text-sm font-semibold ${
    dark ? "text-slate-300" : "text-slate-700"
  }`;

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        if (
          signInError.message.toLowerCase().includes("email not confirmed")
        ) {
          setError("Please confirm your email address before signing in.");
        } else {
          setError("Invalid email or password. Please try again.");
        }
        return;
      }

      router.replace("/");
router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className={`relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-5 py-16 sm:px-8 ${
        dark ? "bg-[#050B18]" : "bg-slate-50"
      }`}
    >
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-blue-950/20 lg:grid-cols-2">
        {/* LEFT PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0B1E3D] via-[#0A1730] to-[#06101F] p-12 lg:flex">
          <div className="pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-[100px]" />

          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/30">
              <BookOpen size={28} />
            </div>

            <h2 className="mt-10 text-4xl font-black leading-tight text-white">
              Welcome Back to
              <span className="mt-2 block bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                SELFSTUDY.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-8 text-slate-400">
              Your personal learning space is ready. Stay focused, keep
              learning, and make every study session count.
            </p>
          </div>

          <div className="relative mt-16 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <Sparkles className="text-cyan-400" size={20} />
              <p className="text-sm font-semibold text-white">
                Your Learning Journey
              </p>
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-400">
              Plan smarter. Stay consistent. Track your progress. Achieve
              your goals.
            </p>

            <p className="mt-5 text-[10px] font-bold tracking-[0.25em] text-blue-400">
              LEARN • PLAN • TRACK • ACHIEVE
            </p>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div
          className={`p-7 sm:p-12 lg:p-14 ${
            dark ? "bg-[#0B1628]" : "bg-white"
          }`}
        >
          <div className="mb-10">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20 lg:hidden">
              <BookOpen size={24} />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
              Welcome Back
            </p>

            <h1
              className={`mt-3 text-3xl font-black tracking-tight sm:text-4xl ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              Sign In
            </h1>

            <p
              className={`mt-3 text-sm leading-7 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Enter your details to access your personal learning space.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-6">
            {/* EMAIL */}
            <div>
              <label htmlFor="email" className={`${labelStyle} mb-2 block`}>
                Email Address
              </label>

              <div className={fieldStyle}>
                <Mail size={18} className="shrink-0 text-slate-400" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputStyle}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="password" className={labelStyle}>
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-blue-500 transition hover:text-cyan-500"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className={fieldStyle}>
                <LockKeyhole size={18} className="shrink-0 text-slate-400" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="shrink-0 text-slate-400 transition hover:text-blue-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* REMEMBER ME */}
            <label
              className={`flex cursor-pointer items-center gap-3 text-sm ${
                dark ? "text-slate-400" : "text-slate-600"
              }`}
            >
              <input
                type="checkbox"
                name="remember"
                className="h-4 w-4 accent-blue-600"
              />
              Remember me
            </label>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {error}
              </div>
            )}

            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-500 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* REGISTER LINK */}
          <div
            className={`mt-9 border-t pt-7 text-center ${
              dark ? "border-white/10" : "border-slate-100"
            }`}
          >
            <p
              className={`text-sm ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-blue-500 transition hover:text-cyan-500"
              >
                Create Account
              </Link>
            </p>
          </div>

          <p
            className={`mt-8 text-center text-[10px] tracking-wider ${
              dark ? "text-slate-600" : "text-slate-400"
            }`}
          >
            LEARN • PLAN • TRACK • ACHIEVE
          </p>
        </div>
      </div>
    </section>
  );
}

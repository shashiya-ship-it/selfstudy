
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  Sparkles,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type RegisterFormProps = {
  dark: boolean;
};

export default function RegisterForm({ dark }: RegisterFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const inputStyle = `w-full bg-transparent py-4 text-sm outline-none ${
    dark
      ? "text-white placeholder:text-slate-500"
      : "text-slate-900 placeholder:text-slate-400"
  }`;

  const fieldStyle = `flex items-center gap-3 rounded-xl border px-4 transition-all duration-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 ${
    dark
      ? "border-slate-600/70 bg-[#101F35] shadow-inner shadow-black/10"
      : "border-slate-300 bg-slate-100 shadow-inner shadow-slate-200/40"
  }`;

  const labelStyle = `mb-2 block text-sm font-semibold ${
    dark ? "text-slate-300" : "text-slate-700"
  }`;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.user && data.session) {
        // Account created and signed in successfully
        router.replace("/");
        router.refresh();
        return;
      }

      if (data.user && !data.session) {
        setSuccessMessage(
          "Your account has been created. Please check your Supabase email confirmation settings."
        );
      } else {
        setErrorMessage(
          "We could not create your account. Please try again."
        );
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      if (message.toLowerCase().includes("already registered")) {
        setErrorMessage(
          "An account with this email already exists. Please sign in instead."
        );
      } else if (message.toLowerCase().includes("invalid email")) {
        setErrorMessage("Please enter a valid email address.");
      } else if (
        message.toLowerCase().includes("password should be")
      ) {
        setErrorMessage(
          "Your password is too weak. Please choose a stronger password."
        );
      } else {
        setErrorMessage(message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={`relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-5 py-16 sm:px-8 ${
        dark ? "bg-[#050B18]" : "bg-slate-50"
      }`}
    >
      {/* Background Effects */}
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
              Build Your
              <span className="mt-2 block bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Learning Future.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-8 text-slate-400">
              Create your free account and bring all your learning activities
              together in one organized space.
            </p>

            <div className="mt-9 space-y-4">
              {[
                "Organize all your subjects",
                "Plan your daily study sessions",
                "Track your learning progress",
                "Achieve your personal goals",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-cyan-400" />
                  <span className="text-sm text-slate-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mt-12 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <Sparkles className="text-cyan-400" size={20} />
              <p className="text-sm font-semibold text-white">
                Start Your Journey Today
              </p>
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-400">
              A better learning experience begins with a simple step.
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
          <div className="mb-8">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/20 lg:hidden">
              <BookOpen size={24} />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
              Get Started For Free
            </p>

            <h1
              className={`mt-3 text-3xl font-black tracking-tight sm:text-4xl ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              Create Account
            </h1>

            <p
              className={`mt-3 text-sm leading-7 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Create your account and start building better study habits.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* FULL NAME */}
            <div>
              <label htmlFor="fullName" className={labelStyle}>
                Full Name
              </label>

              <div className={fieldStyle}>
                <UserRound size={18} className="shrink-0 text-slate-400" />
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputStyle}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label htmlFor="registerEmail" className={labelStyle}>
                Email Address
              </label>

              <div className={fieldStyle}>
                <Mail size={18} className="shrink-0 text-slate-400" />
                <input
                  id="registerEmail"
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
              <label htmlFor="registerPassword" className={labelStyle}>
                Password
              </label>

              <div className={fieldStyle}>
                <LockKeyhole size={18} className="shrink-0 text-slate-400" />

                <input
                  id="registerPassword"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={8}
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

              <p className="mt-2 text-[11px] text-slate-500">
                Use at least 8 characters.
              </p>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label htmlFor="confirmPassword" className={labelStyle}>
                Confirm Password
              </label>

              <div className={fieldStyle}>
                <LockKeyhole size={18} className="shrink-0 text-slate-400" />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputStyle}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="shrink-0 text-slate-400 transition hover:text-blue-500"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* TERMS */}
            <label
              className={`flex cursor-pointer items-start gap-3 text-xs leading-6 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <input
                type="checkbox"
                name="terms"
                required
                className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
              />
              <span>
                I agree to the Terms of Service and Privacy Policy.
              </span>
            </label>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{errorMessage}</p>
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {successMessage && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-500"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <p>{successMessage}</p>
              </div>
            )}

            {/* CREATE ACCOUNT */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-500 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* LOGIN LINK */}
          <div
            className={`mt-8 border-t pt-7 text-center ${
              dark ? "border-white/10" : "border-slate-100"
            }`}
          >
            <p
              className={`text-sm ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-blue-500 transition hover:text-cyan-500"
              >
                Sign In
              </Link>
            </p>
          </div>

          <p
            className={`mt-7 text-center text-[10px] tracking-wider ${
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

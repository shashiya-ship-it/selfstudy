
"use client";

import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Target,
  TrendingUp,
} from "lucide-react";

type CTAProps = {
  dark: boolean;
};

export default function CTA({ dark }: CTAProps) {
  return (
    <section
      className={`relative overflow-hidden px-5 py-24 sm:px-8 lg:px-12 ${
        dark ? "bg-[#071225] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute left-0 top-0 h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="relative mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[2rem] border border-blue-500/20 bg-gradient-to-br from-blue-950 via-[#0B1A35] to-cyan-950 px-6 py-16 text-center text-white shadow-2xl shadow-blue-950/20 sm:px-12 lg:py-20">
          {/* Decorative Shapes */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-3xl">
            <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              <Sparkles size={14} />
              Start Your Journey
            </span>

            <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Ready to Take Control of Your{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
                Learning?
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-blue-100/70 sm:text-base">
              Create your personal study space, organize your subjects, build
              better habits and move closer to your goals every day.
            </p>

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 text-sm font-bold text-blue-950 shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:bg-cyan-50"
              >
                Create Free Account
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/10"
              >
                Sign In
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-medium text-blue-100/70">
              <span className="flex items-center gap-2">
                <BookOpen size={16} className="text-cyan-300" />
                Any Subject
              </span>
              <span className="flex items-center gap-2">
                <Target size={16} className="text-cyan-300" />
                Personal Goals
              </span>
              <span className="flex items-center gap-2">
                <TrendingUp size={16} className="text-cyan-300" />
                Track Progress
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

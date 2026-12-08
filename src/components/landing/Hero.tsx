
"use client";

import Link from "next/link";
import type { ElementType } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  TrendingUp,
  Zap,
} from "lucide-react";

type HeroProps = {
  dark: boolean;
};

const weeklyData = [0, 0, 0, 0, 0, 0, 0];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Hero({ dark }: HeroProps) {
  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[760px] max-w-[1400px] items-center px-6 pb-20 pt-36 lg:px-16"
    >
      {/* BACKGROUND GLOWS */}
      <div className="pointer-events-none absolute left-1/2 top-20 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[130px]" />
      <div className="pointer-events-none absolute right-0 top-40 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

      <div className="relative z-10 grid w-full items-center gap-16 lg:grid-cols-2">

        {/* LEFT CONTENT */}
        <div>
          <div
            className={`mb-8 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
              dark
                ? "border-blue-500/20 bg-blue-500/10 text-blue-300"
                : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
          >
            <Zap size={14} />
            YOUR PERSONAL LEARNING PLATFORM
          </div>

          <h1 className="max-w-[650px] text-5xl font-black leading-[1.12] tracking-tight sm:text-6xl lg:text-[68px]">
            Make Every
            <span className="block">Study Session</span>
            <span className="block bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Count.
            </span>
          </h1>

          <p
            className={`mt-7 max-w-[520px] text-base leading-8 sm:text-lg ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Take control of your learning journey. Create study plans,
            organize subjects, stay focused, and track your progress.
            Everything you need, all in one personal study space.
          </p>

          {/* ACTIONS */}
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="group rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/25 transition hover:-translate-y-1 hover:bg-blue-500"
            >
              Start Learning for Free
              <ArrowRight
                size={17}
                className="ml-3 inline transition group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/features"
              className={`rounded-xl border px-7 py-4 text-sm font-bold transition hover:border-blue-500 ${
                dark ? "border-white/10" : "border-slate-300"
              }`}
            >
              Explore Features
            </Link>
          </div>

          {/* BENEFITS */}
          <div
            className={`mt-12 flex flex-wrap gap-6 text-sm ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {[
              "Completely Free",
              "Personal Study Space",
              "Any Subject",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT DASHBOARD PREVIEW */}
        <div className="relative mx-auto w-full max-w-[570px]">
          <div className="absolute -inset-5 rounded-[35px] bg-blue-500/10 blur-3xl" />

          <div
            className={`relative rounded-[26px] border p-5 shadow-2xl sm:p-7 ${
              dark
                ? "border-white/10 bg-[#101827]"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* HEADER */}
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p
                  className={`text-xs ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  YOUR PERSONAL WORKSPACE
                </p>

                <h3 className="mt-1 text-xl font-bold">
                  My Dashboard
                </h3>
              </div>

              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                <LayoutDashboard size={21} />
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={Clock3}
                label="Study Hours"
                value="0h"
                dark={dark}
              />

              <StatCard
                icon={CheckCircle2}
                label="Completed Tasks"
                value="0"
                dark={dark}
              />

              <StatCard
                icon={BookOpen}
                label="My Subjects"
                value="0"
                dark={dark}
              />

              <StatCard
                icon={Zap}
                label="Current Streak"
                value="0 days"
                dark={dark}
              />
            </div>

            {/* CHART */}
            <div
              className={`mt-4 rounded-2xl border p-5 ${
                dark
                  ? "border-white/[0.07] bg-white/[0.03]"
                  : "border-slate-100 bg-white"
              }`}
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold">
                    Weekly Study Activity
                  </h4>

                  <p
                    className={`mt-1 text-xs ${
                      dark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Your focused study time
                  </p>
                </div>

                <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-500">
                  This Week
                </span>
              </div>

              <div className="flex h-32 items-end justify-between gap-3">
                {weeklyData.map((height, index) => (
                  <div
                    key={days[index]}
                    className="flex h-full flex-1 flex-col justify-end"
                  >
                    <div className="flex h-full items-end">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-blue-700 to-cyan-400 opacity-70"
                        style={{
                          height: height ? `${height}%` : "4px",
                        }}
                      />
                    </div>

                    <span
                      className={`mt-2 text-center text-[10px] ${
                        dark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {days[index]}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className={`mt-4 flex justify-between border-t pt-4 text-xs ${
                  dark
                    ? "border-white/10 text-slate-400"
                    : "border-slate-100 text-slate-500"
                }`}
              >
                <span>Total study time</span>
                <span className="font-bold text-blue-500">0 hours</span>
              </div>
            </div>

            {/* STREAK */}
            <div
              className={`mt-4 flex items-center gap-4 rounded-2xl border p-4 ${
                dark
                  ? "border-white/[0.07] bg-white/[0.03]"
                  : "border-slate-100 bg-slate-50"
              }`}
            >
              <div className="rounded-xl bg-orange-500/10 p-3 text-orange-500">
                <Zap size={21} />
              </div>

              <div className="flex-1">
                <h4 className="text-sm font-bold">
                  Keep Your Streak Going!
                </h4>

                <p
                  className={`mt-1 text-xs ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Start today and build your study habit.
                </p>
              </div>

              <TrendingUp size={20} className="text-emerald-500" />
            </div>
          </div>

          {/* FLOATING CARD */}
          <div className="absolute -left-8 top-28 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#111D32] p-4 shadow-2xl sm:flex">
            <div className="rounded-xl bg-blue-500/15 p-2 text-blue-400">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <p className="text-xs font-bold text-white">
                Your Progress
              </p>

              <p className="text-[10px] text-slate-400">
                Every step matters!
              </p>
            </div>

            <ArrowUpRight size={15} className="text-blue-400" />
          </div>

          <div className="absolute -bottom-6 -right-5 hidden rounded-2xl border border-white/10 bg-[#111D32] p-4 shadow-2xl sm:block">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/15 p-2 text-blue-400">
                <BookOpen size={20} />
              </div>

              <div>
                <p className="text-xs font-bold text-white">
                  Learning Mode
                </p>

                <p className="text-[10px] text-slate-400">
                  Keep learning and growing!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* REUSABLE STAT CARD */

function StatCard({
  icon: Icon,
  label,
  value,
  dark,
}: {
  icon: ElementType;
  label: string;
  value: string;
  dark: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        dark
          ? "border-white/[0.07] bg-white/[0.03]"
          : "border-slate-100 bg-slate-50"
      }`}
    >
      <Icon size={19} className="mb-4 text-blue-500" />

      <h4 className="text-2xl font-black">{value}</h4>

      <p
        className={`mt-1 text-xs ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {label}
      </p>
    </div>
  );
}

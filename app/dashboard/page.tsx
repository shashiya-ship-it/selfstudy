
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Clock3,
  Target,
  TrendingUp,
  LogOut,
  LayoutDashboard,
  CheckCircle2,
  Flame,
  ArrowUpRight,
  Plus,
  Timer,
  BarChart3,
  ClipboardList,
  Sparkles,
  CalendarCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function DashboardPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [name, setName] = useState("Student");
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      const fullName = user.user_metadata?.full_name;

      setName(
        typeof fullName === "string" && fullName.trim()
          ? fullName.trim()
          : user.email?.split("@")[0] || "Student"
      );

      setLoading(false);
    };

    checkUser();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleLogout = async () => {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();

    if (error) {
      setSigningOut(false);
      return;
    }

    router.replace("/");
    router.refresh();
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050B18] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-400">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  const stats = [
    {
      title: "Study Hours",
      value: "0h",
      detail: "Total focused time",
      icon: Clock3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Completed Tasks",
      value: "0",
      detail: "Tasks completed",
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "My Subjects",
      value: "0",
      detail: "Subjects organized",
      icon: BookOpen,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      title: "Current Streak",
      value: "0 days",
      detail: "Keep building habits",
      icon: Flame,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  const weeklyData = [
    { day: "Mon", value: 0 },
    { day: "Tue", value: 0 },
    { day: "Wed", value: 0 },
    { day: "Thu", value: 0 },
    { day: "Fri", value: 0 },
    { day: "Sat", value: 0 },
    { day: "Sun", value: 0 },
  ];

  const quickLinks = [
    {
      title: "My Subjects",
      description: "Organize your subjects",
      icon: BookOpen,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Study Planner",
      description: "Plan your study sessions",
      icon: CalendarDays,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      title: "My Tasks",
      description: "Manage your daily tasks",
      icon: ClipboardList,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      title: "Focus Timer",
      description: "Stay focused and productive",
      icon: Timer,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "My Goals",
      description: "Set your learning goals",
      icon: Target,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      title: "My Progress",
      description: "Review your performance",
      icon: TrendingUp,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#050B18] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 shadow-lg shadow-blue-600/20">
              <BookOpen size={23} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">
                SELFSTUDY<span className="text-blue-400">.</span>
              </h1>
              <p className="text-xs text-slate-400">
                Personal Learning Space
              </p>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="hidden rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-blue-500/40 hover:text-blue-400 sm:block"
            >
              Home
            </button>

            <button
              onClick={handleLogout}
              disabled={signingOut}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
            >
              <LogOut size={16} />
              {signingOut ? "Signing Out..." : "Sign Out"}
            </button>
          </div>
        </header>

        {/* WELCOME */}
        <section className="relative mt-9 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#10274A] via-[#0B1B33] to-[#081321] p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-60 w-60 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-bold text-blue-300">
              <Sparkles size={14} />
              YOUR LEARNING JOURNEY
            </div>

            <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
              Welcome back,
              <span className="block bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                {name}!
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Every small step brings you closer to your goals. Organize your
              learning, stay focused, and make today count.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              Explore Learning Space
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="absolute bottom-5 right-8 hidden opacity-20 lg:block">
            <LayoutDashboard size={150} strokeWidth={0.8} />
          </div>
        </section>

        {/* SECTION TITLE */}
        <section className="mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-blue-400">
              YOUR OVERVIEW
            </p>
            <h2 className="mt-2 text-2xl font-black">
              Study Summary
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              An overview of your learning activity
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CalendarCheck size={15} />
            Personal Overview
          </div>
        </section>

        {/* STATS */}
        <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/[0.08] bg-[#0B1628] p-5 transition hover:-translate-y-1 hover:border-blue-500/30"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                  <ArrowUpRight size={17} className="text-slate-600" />
                </div>

                <p className="mt-5 text-3xl font-black">{stat.value}</p>
                <h3 className="mt-1 text-sm font-bold text-slate-300">
                  {stat.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {stat.detail}
                </p>
              </div>
            );
          })}
        </section>

        {/* CHART + ACTIVITY */}
        <section className="mt-6 grid gap-5 lg:grid-cols-3">

          {/* WEEKLY CHART */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1628] p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 size={19} className="text-blue-400" />
                  <h3 className="font-bold">Weekly Study Activity</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Your focused study time throughout the week
                </p>
              </div>
              <span className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400">
                This Week
              </span>
            </div>

            <div className="mt-8 flex h-48 items-end justify-between gap-3">
              {weeklyData.map((item) => (
                <div
                  key={item.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                >
                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-blue-700 to-cyan-400 opacity-70 transition-all"
                      style={{
                        height: item.value ? `${item.value}%` : "4px",
                      }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{item.day}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <span className="text-xs text-slate-500">
                Total study time
              </span>
              <span className="text-sm font-bold text-blue-400">0 hours</span>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B1628] p-6">
            <div className="flex items-center gap-2">
              <Clock3 size={19} className="text-cyan-400" />
              <h3 className="font-bold">Recent Activity</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Your latest learning activities
            </p>

            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                <BookOpen size={22} />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-300">
                No activity yet
              </p>
              <p className="mt-2 max-w-[220px] text-xs leading-5 text-slate-500">
                Your study activities will appear here as you start learning.
              </p>
            </div>
          </div>
        </section>

        {/* QUICK ACCESS */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-blue-400">
                GET STARTED
              </p>
              <h2 className="mt-2 text-2xl font-black">
                Quick Access
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Jump straight into your study tools
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.title}
                  onClick={() => alert(`${item.title} will be available soon.`)}
                  className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#0B1628] p-5 text-left transition hover:-translate-y-1 hover:border-blue-500/40 hover:bg-[#101F35]"
                >
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-600 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-400"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* UPCOMING TASKS */}
        <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0B1628] p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <CalendarDays size={21} />
            </div>
            <div>
              <h3 className="font-bold">Upcoming Tasks</h3>
              <p className="mt-1 text-xs text-slate-500">
                Stay prepared for your next study sessions
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
            <Target size={25} className="mx-auto text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-300">
              Nothing scheduled yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your upcoming tasks will appear here.
            </p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-white/[0.08] py-6 text-center">
          <p className="text-xs text-slate-500">
            © 2026 SELFSTUDY. Your personal learning space.
          </p>
        </footer>
      </div>
    </main>
  );
}

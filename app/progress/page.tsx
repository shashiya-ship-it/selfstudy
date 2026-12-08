
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  TrendingUp,
  Clock3,
  BookOpen,
  Target,
  CalendarDays,
  Loader2,
  Award,
  BarChart3,
  PlusCircle,
  LayoutDashboard,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTheme } from "@/hooks/useTheme";
import { createClient } from "@/lib/supabase/client";

type Subject = {
  id: string;
  name: string;
  color: string;
};

type StudySession = {
  id: string;
  duration_minutes: number;
  studied_at: string;
  subject_id: string | null;
  started_at: string | null;
  ended_at: string | null;
  session_type?: string | null;
};

type Period = "day" | "week" | "month";
type MainTab = "overview" | "manual";

const COLORS = [
  "#2563EB",
  "#06B6D4",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#F97316",
];

export default function ProgressPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const [supabase] = useState(() => createClient());

  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);

  const [period, setPeriod] = useState<Period>("week");
  const [activeTab, setActiveTab] = useState<MainTab>("overview");

  const [todayDate, setTodayDate] = useState("");

  const [manualSubject, setManualSubject] = useState("");
  const [manualDate, setManualDate] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");
  const [savingManual, setSavingManual] = useState(false);
  const [manualMessage, setManualMessage] = useState("");
  const [manualError, setManualError] = useState(false);

  // Delete states
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(
    null
  );
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteError, setDeleteError] = useState(false);

  // Set current date after mounting.
  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const localDate = `${year}-${month}-${day}`;

    setTodayDate(localDate);
    setManualDate(localDate);
  }, []);

  // Load subjects and study sessions.
  useEffect(() => {
    let active = true;

    async function loadProgress() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      const [subjectResult, sessionResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", user.id)
          .order("name"),

        supabase
          .from("study_sessions")
          .select(
            "id, duration_minutes, studied_at, subject_id, started_at, ended_at, session_type"
          )
          .eq("user_id", user.id)
          .order("studied_at", { ascending: true }),
      ]);

      if (!active) return;

      if (subjectResult.error) {
        console.error(subjectResult.error.message);
      } else {
        setSubjects(subjectResult.data || []);
      }

      if (sessionResult.error) {
        console.error(sessionResult.error.message);
      } else {
        setSessions((sessionResult.data || []) as StudySession[]);
      }

      setLoading(false);
    }

    loadProgress();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  // Save manual study session.
  async function saveManualSession() {
    setManualMessage("");
    setManualError(false);

    if (!manualDate || !startTime || !endTime) {
      setManualMessage("Please complete all required fields.");
      setManualError(true);
      return;
    }

    const startedAt = new Date(`${manualDate}T${startTime}:00`);
    const endedAt = new Date(`${manualDate}T${endTime}:00`);

    if (
      Number.isNaN(startedAt.getTime()) ||
      Number.isNaN(endedAt.getTime())
    ) {
      setManualMessage("Please enter a valid date and time.");
      setManualError(true);
      return;
    }

    const durationMinutes = Math.round(
      (endedAt.getTime() - startedAt.getTime()) / 60000
    );

    if (durationMinutes <= 0) {
      setManualMessage("End time must be later than start time.");
      setManualError(true);
      return;
    }

    if (endedAt.getTime() > Date.now()) {
      setManualMessage("Study sessions cannot end in the future.");
      setManualError(true);
      return;
    }

    setSavingManual(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      setSavingManual(false);
      return;
    }

    const { data, error } = await supabase
      .from("study_sessions")
      .insert({
        user_id: user.id,
        subject_id: manualSubject || null,
        duration_minutes: durationMinutes,
        studied_at: endedAt.toISOString(),
        session_type: "custom",
        started_at: startedAt.toISOString(),
        ended_at: endedAt.toISOString(),
      })
      .select(
        "id, duration_minutes, studied_at, subject_id, started_at, ended_at, session_type"
      )
      .single();

    if (error) {
      setManualMessage(`Unable to save: ${error.message}`);
      setManualError(true);
    } else {
      setSessions((current) =>
        [...current, data as StudySession].sort(
          (a, b) =>
            new Date(a.studied_at).getTime() -
            new Date(b.studied_at).getTime()
        )
      );

      setManualMessage(
        `${durationMinutes} minutes of study time added successfully!`
      );

      setStartTime("08:00");
      setEndTime("09:00");
    }

    setSavingManual(false);
  }

  // Delete a study session.
  async function deleteStudySession(session: StudySession) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this study session? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingSessionId(session.id);
    setDeleteMessage("");
    setDeleteError(false);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      setDeletingSessionId(null);
      return;
    }

    const { error } = await supabase
      .from("study_sessions")
      .delete()
      .eq("id", session.id)
      .eq("user_id", user.id);

    if (error) {
      setDeleteMessage(`Unable to delete session: ${error.message}`);
      setDeleteError(true);
    } else {
      setSessions((current) =>
        current.filter((item) => item.id !== session.id)
      );

      setDeleteMessage("Study session deleted successfully.");
    }

    setDeletingSessionId(null);
  }

  // Statistics.
  const stats = useMemo(() => {
    const totalMinutes = sessions.reduce(
      (sum, session) => sum + session.duration_minutes,
      0
    );

    const today = todayDate
      ? new Date(`${todayDate}T00:00:00`).toDateString()
      : "";

    const todayMinutes = today
      ? sessions
          .filter(
            (session) =>
              new Date(session.studied_at).toDateString() === today
          )
          .reduce((sum, session) => sum + session.duration_minutes, 0)
      : 0;

    const activeDays = new Set(
      sessions.map((session) =>
        new Date(session.studied_at).toDateString()
      )
    ).size;

    const averageMinutes =
      sessions.length > 0
        ? Math.round(totalMinutes / sessions.length)
        : 0;

    return {
      totalMinutes,
      todayMinutes,
      activeDays,
      averageMinutes,
      totalSessions: sessions.length,
    };
  }, [sessions, todayDate]);

  // Chart data.
  const chartData = useMemo(() => {
    if (!todayDate) return [];

    if (period === "day") {
      const today = new Date(`${todayDate}T00:00:00`);

      return Array.from({ length: 24 }, (_, hour) => {
        const minutes = sessions
          .filter((session) => {
            const sessionDate = new Date(session.studied_at);

            return (
              sessionDate.toDateString() === today.toDateString() &&
              sessionDate.getHours() === hour
            );
          })
          .reduce((sum, session) => sum + session.duration_minutes, 0);

        const label =
          hour === 0
            ? "12 AM"
            : hour < 12
              ? `${hour} AM`
              : hour === 12
                ? "12 PM"
                : `${hour - 12} PM`;

        return {
          date: label,
          minutes,
        };
      });
    }

    const days = period === "week" ? 7 : 30;
    const result = [];
    const baseDate = new Date(`${todayDate}T00:00:00`);

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(baseDate.getTime());
      date.setDate(date.getDate() - i);

      const minutes = sessions
        .filter((session) => {
          const sessionDate = new Date(session.studied_at);
          return sessionDate.toDateString() === date.toDateString();
        })
        .reduce((sum, session) => sum + session.duration_minutes, 0);

      result.push({
        date: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        minutes,
      });
    }

    return result;
  }, [sessions, period, todayDate]);

  // Subject progress.
  const subjectData = useMemo(() => {
    return subjects
      .map((subject, index) => {
        const minutes = sessions
          .filter((session) => session.subject_id === subject.id)
          .reduce((sum, session) => sum + session.duration_minutes, 0);

        return {
          name: subject.name,
          minutes,
          color: subject.color || COLORS[index % COLORS.length],
        };
      })
      .filter((subject) => subject.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
  }, [sessions, subjects]);

  const topSubject = subjectData[0];

  const maxChartValue = Math.max(
    60,
    ...chartData.map((item) => item.minutes)
  );

  function formatDuration(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h`;
    return `${mins}m`;
  }

  const cardClass = dark
    ? "border-white/10 bg-[#0B1628]"
    : "border-slate-200 bg-white";

  const headingClass = dark ? "text-white" : "text-slate-900";
  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 ${
    dark
      ? "border-white/10 bg-[#050B18] text-white"
      : "border-slate-200 bg-slate-50 text-slate-900"
  }`;

  const tooltipStyle = {
    backgroundColor: dark ? "#0B1628" : "#FFFFFF",
    border: `1px solid ${dark ? "#334155" : "#E2E8F0"}`,
    borderRadius: "12px",
    color: dark ? "#FFFFFF" : "#0F172A",
  };

  return (
    <div
      className={
        dark
          ? "min-h-screen bg-[#050B18]"
          : "min-h-screen bg-slate-50"
      }
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <Link
            href="/features"
            className={`mb-6 inline-flex items-center gap-2 text-sm font-semibold ${mutedClass} hover:text-blue-500`}
          >
            <ArrowLeft size={17} />
            Back to features
          </Link>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            YOUR LEARNING JOURNEY
          </p>

          <h1 className={`mt-2 text-3xl font-black sm:text-4xl ${headingClass}`}>
            Study Progress
          </h1>

          <p className={`mt-2 text-sm ${mutedClass}`}>
            Understand your study habits and track your learning achievements.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-80 items-center justify-center">
            <Loader2 className="animate-spin text-blue-500" size={35} />
          </div>
        ) : (
          <>
            {/* MAIN CATEGORY TABS */}
            <div
              className={`mb-8 flex flex-wrap gap-2 rounded-2xl border p-2 ${cardClass}`}
            >
              <button
                onClick={() => setActiveTab("overview")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                  activeTab === "overview"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : `${mutedClass} hover:bg-blue-500/10 hover:text-blue-500`
                }`}
              >
                <LayoutDashboard size={18} />
                Overview
              </button>

              <button
                onClick={() => setActiveTab("manual")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                  activeTab === "manual"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : `${mutedClass} hover:bg-blue-500/10 hover:text-blue-500`
                }`}
              >
                <PlusCircle size={18} />
                Add Study Time
              </button>
            </div>

            {/* ADD STUDY TIME */}
            {activeTab === "manual" && (
              <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <PlusCircle size={22} />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
                      MANUAL ENTRY
                    </p>
                    <h2 className={`mt-1 text-xl font-bold ${headingClass}`}>
                      Add Study Time
                    </h2>
                    <p className={`mt-1 text-sm ${mutedClass}`}>
                      Record your study sessions without using the timer.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                      Subject
                    </label>

                    <select
                      value={manualSubject}
                      onChange={(e) => setManualSubject(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">General Study</option>

                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                      Study Date
                    </label>

                    <input
                      type="date"
                      value={manualDate}
                      max={todayDate || undefined}
                      onChange={(e) => setManualDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                      Start Time
                    </label>

                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                      End Time
                    </label>

                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div
                  className={`mt-5 rounded-xl p-4 ${
                    dark ? "bg-[#050B18]" : "bg-slate-50"
                  }`}
                >
                  <p className={`text-xs font-semibold ${mutedClass}`}>
                    SESSION DURATION
                  </p>

                  <p className="mt-1 text-xl font-black text-blue-500">
                    {(() => {
                      if (!manualDate) return "Select a date";

                      const start = new Date(`${manualDate}T${startTime}:00`);
                      const end = new Date(`${manualDate}T${endTime}:00`);
                      const diff = Math.round(
                        (end.getTime() - start.getTime()) / 60000
                      );

                      return diff > 0
                        ? formatDuration(diff)
                        : "Invalid time";
                    })()}
                  </p>
                </div>

                {manualMessage && (
                  <p
                    className={`mt-4 text-sm font-medium ${
                      manualError ? "text-red-500" : "text-emerald-500"
                    }`}
                  >
                    {manualMessage}
                  </p>
                )}

                <button
                  onClick={saveManualSession}
                  disabled={savingManual || !todayDate}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {savingManual ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <PlusCircle size={17} />
                      Save Study Time
                    </>
                  )}
                </button>
              </section>
            )}

            {/* OVERVIEW */}
            {activeTab === "overview" && (
              <>
                {/* STATISTICS */}
                <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: "Total Study Time",
                      value: formatDuration(stats.totalMinutes),
                      icon: Clock3,
                      color: "text-blue-500",
                      bg: "bg-blue-500/10",
                    },
                    {
                      label: "Today's Study Time",
                      value: formatDuration(stats.todayMinutes),
                      icon: CalendarDays,
                      color: "text-cyan-500",
                      bg: "bg-cyan-500/10",
                    },
                    {
                      label: "Study Sessions",
                      value: String(stats.totalSessions),
                      icon: BookOpen,
                      color: "text-violet-500",
                      bg: "bg-violet-500/10",
                    },
                    {
                      label: "Active Study Days",
                      value: String(stats.activeDays),
                      icon: TrendingUp,
                      color: "text-emerald-500",
                      bg: "bg-emerald-500/10",
                    },
                  ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        key={stat.label}
                        className={`rounded-2xl border p-5 ${cardClass}`}
                      >
                        <div className="flex items-center justify-between">
                          <p className={`text-sm ${mutedClass}`}>
                            {stat.label}
                          </p>

                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                          >
                            <Icon size={20} />
                          </div>
                        </div>

                        <p className={`mt-4 text-3xl font-black ${headingClass}`}>
                          {stat.value}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* CHARTS */}
                <div className="mb-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                  <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className={`text-xl font-bold ${headingClass}`}>
                          Study Activity
                        </h2>
                        <p className={`mt-1 text-sm ${mutedClass}`}>
                          {period === "day"
                            ? "Your hourly study activity today."
                            : "Your daily study time."}
                        </p>
                      </div>

                      <div
                        className={`flex flex-wrap rounded-xl border p-1 ${
                          dark ? "border-white/10" : "border-slate-200"
                        }`}
                      >
                        {[
                          { value: "day", label: "1 Day" },
                          { value: "week", label: "7 Days" },
                          { value: "month", label: "30 Days" },
                        ].map((item) => (
                          <button
                            key={item.value}
                            onClick={() => setPeriod(item.value as Period)}
                            className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                              period === item.value
                                ? "bg-blue-600 text-white"
                                : `${mutedClass} hover:text-blue-500`
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {sessions.length === 0 ? (
                      <div className="flex h-72 flex-col items-center justify-center text-center">
                        <BarChart3 size={40} className={mutedClass} />
                        <p className={`mt-4 font-bold ${headingClass}`}>
                          No Study Data Yet
                        </p>
                        <p className={`mt-2 text-sm ${mutedClass}`}>
                          Complete study sessions to see your activity chart.
                        </p>
                      </div>
                    ) : (
                      <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={chartData}
                            margin={{
                              top: 5,
                              right: 5,
                              left: -15,
                              bottom: 5,
                            }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke={dark ? "#1E293B" : "#E2E8F0"}
                              vertical={false}
                            />

                            <XAxis
                              dataKey="date"
                              tick={{
                                fill: dark ? "#94A3B8" : "#64748B",
                                fontSize: period === "day" ? 9 : 11,
                              }}
                              axisLine={false}
                              tickLine={false}
                              interval={
                                period === "month"
                                  ? 4
                                  : period === "day"
                                    ? 2
                                    : 0
                              }
                              angle={period === "day" ? -35 : 0}
                              textAnchor={period === "day" ? "end" : "middle"}
                              height={period === "day" ? 50 : 30}
                            />

                            <YAxis
                              domain={[0, maxChartValue]}
                              tick={{
                                fill: dark ? "#94A3B8" : "#64748B",
                                fontSize: 11,
                              }}
                              axisLine={false}
                              tickLine={false}
                              tickFormatter={(value) => `${value}m`}
                            />

                            <Tooltip
                              contentStyle={tooltipStyle}
                              formatter={(value) => [
                                `${Number(value)} minutes`,
                                "Study Time",
                              ]}
                              labelFormatter={(label) =>
                                period === "day"
                                  ? `${label}`
                                  : `Date: ${label}`
                              }
                            />

                            <Bar
                              dataKey="minutes"
                              name="Study Time"
                              fill="#2563EB"
                              radius={[6, 6, 0, 0]}
                              maxBarSize={period === "day" ? 18 : 35}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {period === "day" && sessions.length > 0 && (
                      <p className={`mt-3 text-center text-xs ${mutedClass}`}>
                        12 AM – 12 AM · 24-hour daily timeline
                      </p>
                    )}
                  </section>

                  {/* SUBJECT PROGRESS */}
                  <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                    <div className="mb-5">
                      <h2 className={`text-xl font-bold ${headingClass}`}>
                        Subject Progress
                      </h2>
                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        Study time by subject.
                      </p>
                    </div>

                    {subjectData.length === 0 ? (
                      <div className="flex h-72 flex-col items-center justify-center text-center">
                        <BookOpen size={40} className={mutedClass} />
                        <p className={`mt-4 font-bold ${headingClass}`}>
                          No Subject Data
                        </p>
                        <p className={`mt-2 text-sm ${mutedClass}`}>
                          Select a subject when recording study sessions.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="h-52">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={subjectData}
                                dataKey="minutes"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={85}
                                paddingAngle={4}
                              >
                                {subjectData.map((subject, index) => (
                                  <Cell
                                    key={subject.name}
                                    fill={
                                      subject.color ||
                                      COLORS[index % COLORS.length]
                                    }
                                  />
                                ))}
                              </Pie>

                              <Tooltip
                                contentStyle={tooltipStyle}
                                formatter={(value) => [
                                  `${Number(value)} minutes`,
                                  "Study Time",
                                ]}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="mt-4 space-y-3">
                          {subjectData.slice(0, 6).map((subject, index) => (
                            <div
                              key={subject.name}
                              className="flex items-center justify-between gap-3"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className="h-3 w-3 shrink-0 rounded-full"
                                  style={{
                                    backgroundColor:
                                      subject.color ||
                                      COLORS[index % COLORS.length],
                                  }}
                                />

                                <span
                                  className={`truncate text-sm font-medium ${headingClass}`}
                                >
                                  {subject.name}
                                </span>
                              </div>

                              <span className={`shrink-0 text-sm font-bold ${mutedClass}`}>
                                {formatDuration(subject.minutes)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </section>
                </div>

                {/* STUDY SESSIONS */}
                <section className={`mb-8 rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold ${headingClass}`}>
                      Study Sessions
                    </h2>

                    <p className={`mt-1 text-sm ${mutedClass}`}>
                      View and manage your recorded study sessions.
                    </p>
                  </div>

                  {deleteMessage && (
                    <p
                      className={`mb-4 text-sm font-medium ${
                        deleteError ? "text-red-500" : "text-emerald-500"
                      }`}
                    >
                      {deleteMessage}
                    </p>
                  )}

                  {sessions.length === 0 ? (
                    <div className="rounded-2xl bg-slate-500/5 p-8 text-center">
                      <BookOpen size={35} className={`mx-auto ${mutedClass}`} />

                      <p className={`mt-3 font-bold ${headingClass}`}>
                        No Study Sessions
                      </p>

                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        Your recorded study sessions will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...sessions]
                        .sort(
                          (a, b) =>
                            new Date(b.studied_at).getTime() -
                            new Date(a.studied_at).getTime()
                        )
                        .map((session) => {
                          const subject = subjects.find(
                            (item) => item.id === session.subject_id
                          );

                          return (
                            <div
                              key={session.id}
                              className={`flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                                dark
                                  ? "border-white/10 bg-[#050B18]"
                                  : "border-slate-200 bg-slate-50"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                                  <Clock3 size={21} />
                                </div>

                                <div className="min-w-0">
                                  <p className={`truncate font-bold ${headingClass}`}>
                                    {subject?.name || "General Study"}
                                  </p>

                                  <p className={`mt-1 text-xs ${mutedClass}`}>
                                    {new Date(session.studied_at).toLocaleString(
                                      "en-US",
                                      {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )}
                                  </p>

                                  <p className={`mt-1 text-xs ${mutedClass}`}>
                                    {session.session_type === "custom"
                                      ? "Manual Entry"
                                      : "Timer Session"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-4 sm:justify-end">
                                <p className="whitespace-nowrap text-lg font-black text-blue-500">
                                  {formatDuration(session.duration_minutes)}
                                </p>

                                <button
                                  type="button"
                                  onClick={() => deleteStudySession(session)}
                                  disabled={deletingSessionId === session.id}
                                  title="Delete Study Session"
                                  aria-label="Delete Study Session"
                                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {deletingSessionId === session.id ? (
                                    <Loader2
                                      size={18}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={18} />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </section>

                {/* HIGHLIGHTS */}
                <div className="grid gap-8 lg:grid-cols-2">
                  <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                        <Award size={22} />
                      </div>

                      <div>
                        <h2 className={`text-xl font-bold ${headingClass}`}>
                          Study Highlights
                        </h2>
                        <p className={`mt-1 text-xs ${mutedClass}`}>
                          Your learning achievements.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div
                        className={`rounded-2xl p-4 ${
                          dark ? "bg-[#050B18]" : "bg-slate-50"
                        }`}
                      >
                        <p className={`text-sm ${mutedClass}`}>
                          Most Studied Subject
                        </p>

                        <p className={`mt-2 text-xl font-black ${headingClass}`}>
                          {topSubject?.name || "Not Available"}
                        </p>

                        {topSubject && (
                          <p className="mt-1 text-sm text-blue-500">
                            {formatDuration(topSubject.minutes)} studied
                          </p>
                        )}
                      </div>

                      <div
                        className={`rounded-2xl p-4 ${
                          dark ? "bg-[#050B18]" : "bg-slate-50"
                        }`}
                      >
                        <p className={`text-sm ${mutedClass}`}>
                          Average Session Duration
                        </p>

                        <p className={`mt-2 text-xl font-black ${headingClass}`}>
                          {formatDuration(stats.averageMinutes)}
                        </p>
                      </div>

                      <div
                        className={`rounded-2xl p-4 ${
                          dark ? "bg-[#050B18]" : "bg-slate-50"
                        }`}
                      >
                        <p className={`text-sm ${mutedClass}`}>
                          Total Subjects Studied
                        </p>

                        <p className={`mt-2 text-xl font-black ${headingClass}`}>
                          {subjectData.length}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* KEEP IMPROVING */}
                  <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                        <Target size={22} />
                      </div>

                      <div>
                        <h2 className={`text-xl font-bold ${headingClass}`}>
                          Keep Improving
                        </h2>
                        <p className={`mt-1 text-xs ${mutedClass}`}>
                          Build a consistent study routine.
                        </p>
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl p-5 ${
                        dark ? "bg-[#050B18]" : "bg-slate-50"
                      }`}
                    >
                      <h3 className={`font-bold ${headingClass}`}>
                        Every Minute Counts
                      </h3>

                      <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>
                        Consistent study sessions help you build better learning
                        habits. Keep tracking your progress and work towards your
                        goals one session at a time.
                      </p>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <Link
                          href="/timer"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                        >
                          <Clock3 size={17} />
                          Start Studying
                        </Link>

                        <Link
                          href="/goals"
                          className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition ${
                            dark
                              ? "border-white/10 text-slate-300 hover:bg-white/5"
                              : "border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          View Goals
                        </Link>
                      </div>
                    </div>
                  </section>
                </div>
              </>
            )}
          </>
        )}
      </main>

      <Footer dark={dark} />
    </div>
  );
}

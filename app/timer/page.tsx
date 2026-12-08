
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Coffee,
  BookOpen,
  Clock3,
  Loader2,
  History,
} from "lucide-react";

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
  session_type: string | null;
  subject_id: string | null;
};

type TimerMode = "custom" | "pomodoro";

const POMODORO_MINUTES = 25;
const BREAK_MINUTES = 5;

export default function TimerPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const [supabase] = useState(() => createClient());

  const [userId, setUserId] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [mode, setMode] = useState<TimerMode>("pomodoro");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [customMinutes, setCustomMinutes] = useState(30);

  const [remainingSeconds, setRemainingSeconds] = useState(
    POMODORO_MINUTES * 60
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [message, setMessage] = useState("");

  // Current date is initialized after mounting.
  const [today, setToday] = useState("");

  const startedAtRef = useRef<string | null>(null);
  const elapsedSecondsRef = useRef(0);
  const savedRef = useRef(false);

  const totalSeconds =
    mode === "pomodoro"
      ? (isBreak ? BREAK_MINUTES : POMODORO_MINUTES) * 60
      : customMinutes * 60;

  useEffect(() => {
    setToday(new Date().toDateString());
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const [subjectResult, sessionResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", user.id)
          .order("name"),

        supabase
          .from("study_sessions")
          .select("id, duration_minutes, studied_at, session_type, subject_id")
          .eq("user_id", user.id)
          .order("studied_at", { ascending: false })
          .limit(10),
      ]);

      if (!active) return;

      if (subjectResult.error) {
        setMessage(subjectResult.error.message);
      } else {
        setSubjects(subjectResult.data || []);
      }

      if (sessionResult.error) {
        setMessage(sessionResult.error.message);
      } else {
        setSessions((sessionResult.data || []) as StudySession[]);
      }

      setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          handleTimerComplete();
          return 0;
        }

        return current - 1;
      });

      elapsedSecondsRef.current += 1;
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (mode === "pomodoro") {
      setRemainingSeconds(
        (isBreak ? BREAK_MINUTES : POMODORO_MINUTES) * 60
      );
    } else {
      setRemainingSeconds(customMinutes * 60);
    }
  }, [mode, customMinutes, isBreak]);

  function startTimer() {
    if (remainingSeconds <= 0) return;

    if (!startedAtRef.current) {
      startedAtRef.current = new Date().toISOString();
    }

    savedRef.current = false;
    setMessage("");
    setIsRunning(true);
  }

  function pauseTimer() {
    setIsRunning(false);
  }

  function resetTimer() {
    setIsRunning(false);
    setIsBreak(false);
    startedAtRef.current = null;
    elapsedSecondsRef.current = 0;
    savedRef.current = false;

    setRemainingSeconds(
      mode === "pomodoro"
        ? POMODORO_MINUTES * 60
        : customMinutes * 60
    );
  }

  function changeMode(nextMode: TimerMode) {
    setIsRunning(false);
    setMode(nextMode);
    setIsBreak(false);
    startedAtRef.current = null;
    elapsedSecondsRef.current = 0;
    savedRef.current = false;

    setRemainingSeconds(
      nextMode === "pomodoro"
        ? POMODORO_MINUTES * 60
        : customMinutes * 60
    );
  }

  async function saveSession(durationSeconds: number) {
    if (!userId || savedRef.current || durationSeconds < 60) return;

    savedRef.current = true;
    setSaving(true);

    const endedAt = new Date().toISOString();
    const startedAt = startedAtRef.current || endedAt;
    const durationMinutes = Math.floor(durationSeconds / 60);

    const { data, error } = await supabase
      .from("study_sessions")
      .insert({
        user_id: userId,
        subject_id: selectedSubject || null,
        duration_minutes: durationMinutes,
        studied_at: endedAt,
        session_type: mode,
        started_at: startedAt,
        ended_at: endedAt,
      })
      .select("id, duration_minutes, studied_at, session_type, subject_id")
      .single();

    if (error) {
      savedRef.current = false;
      setMessage(`Unable to save session: ${error.message}`);
    } else {
      setSessions((current) =>
        [data as StudySession, ...current].slice(0, 10)
      );

      setMessage(
        `${durationMinutes} minutes of study time saved successfully.`
      );
    }

    setSaving(false);
  }

  async function handleTimerComplete() {
    if (mode === "pomodoro" && !isBreak) {
      await saveSession(POMODORO_MINUTES * 60);

      setIsBreak(true);
      setRemainingSeconds(BREAK_MINUTES * 60);
      startedAtRef.current = null;
      elapsedSecondsRef.current = 0;
      savedRef.current = false;
      setMessage("Study session completed! Time for a short break.");
      return;
    }

    if (mode === "custom") {
      await saveSession(customMinutes * 60);
      setMessage("Study session completed! Great work.");
      return;
    }

    setIsBreak(false);
    setRemainingSeconds(POMODORO_MINUTES * 60);
    startedAtRef.current = null;
    elapsedSecondsRef.current = 0;
    savedRef.current = false;
    setMessage("Break completed! Ready for another study session.");
  }

  async function finishSession() {
    setIsRunning(false);

    const elapsed = elapsedSecondsRef.current;

    if (elapsed < 60) {
      setMessage("Study for at least one minute to save a session.");
      return;
    }

    await saveSession(elapsed);
    resetTimer();
  }

  function changeCustomMinutes(value: number) {
    const safeValue = Math.min(180, Math.max(1, value));

    setCustomMinutes(safeValue);

    if (!isRunning) {
      setRemainingSeconds(safeValue * 60);
    }
  }

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  const timeText = `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;

  const progress =
    totalSeconds > 0
      ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100
      : 0;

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

  const todayMinutes = today
    ? sessions
        .filter(
          (session) =>
            new Date(session.studied_at).toDateString() === today
        )
        .reduce(
          (total, session) => total + session.duration_minutes,
          0
        )
    : 0;

  const totalStudyMinutes = sessions.reduce(
    (total, session) => total + session.duration_minutes,
    0
  );

  function formatDuration(value: number) {
    const hours = Math.floor(value / 60);
    const mins = value % 60;

    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  return (
    <div
      className={
        dark
          ? "min-h-screen bg-[#050B18]"
          : "min-h-screen bg-slate-50"
      }
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/features"
            className={`mb-6 inline-flex items-center gap-2 text-sm font-semibold ${mutedClass} hover:text-blue-500`}
          >
            <ArrowLeft size={17} />
            Back to features
          </Link>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
              STUDY MANAGEMENT
            </p>

            <h1
              className={`mt-2 text-3xl font-black sm:text-4xl ${headingClass}`}
            >
              Study Timer
            </h1>

            <p className={`mt-2 text-sm ${mutedClass}`}>
              Focus on your learning and track every study session.
            </p>
          </div>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-xl border p-4 text-sm ${
              dark
                ? "border-blue-400/20 bg-blue-400/10 text-blue-200"
                : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <p className={`text-sm ${mutedClass}`}>
              Today&apos;s Study Time
            </p>
            <p className={`mt-2 text-3xl font-black ${headingClass}`}>
              {formatDuration(todayMinutes)}
            </p>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <p className={`text-sm ${mutedClass}`}>
              Recent Study Time
            </p>
            <p className={`mt-2 text-3xl font-black ${headingClass}`}>
              {formatDuration(totalStudyMinutes)}
            </p>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <p className={`text-sm ${mutedClass}`}>
              Saved Sessions
            </p>
            <p className={`mt-2 text-3xl font-black ${headingClass}`}>
              {sessions.length}
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className={`text-xl font-bold ${headingClass}`}>
                  Focus Timer
                </h2>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  Choose your preferred timer mode.
                </p>
              </div>

              <div
                className={`flex rounded-xl border p-1 ${
                  dark ? "border-white/10" : "border-slate-200"
                }`}
              >
                <button
                  onClick={() => changeMode("pomodoro")}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    mode === "pomodoro"
                      ? "bg-blue-600 text-white"
                      : mutedClass
                  }`}
                >
                  <Coffee size={15} />
                  Pomodoro
                </button>

                <button
                  onClick={() => changeMode("custom")}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    mode === "custom"
                      ? "bg-blue-600 text-white"
                      : mutedClass
                  }`}
                >
                  <Timer size={15} />
                  Custom
                </button>
              </div>
            </div>

            {mode === "custom" && (
              <div className="mb-8">
                <label
                  className={`mb-2 block text-sm font-semibold ${headingClass}`}
                >
                  Duration (Minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  max="180"
                  value={customMinutes}
                  disabled={isRunning}
                  onChange={(e) =>
                    changeCustomMinutes(Number(e.target.value))
                  }
                  className={inputClass}
                />

                <p className={`mt-2 text-xs ${mutedClass}`}>
                  Choose between 1 and 180 minutes.
                </p>
              </div>
            )}

            <div className="mb-8">
              <label
                className={`mb-2 block text-sm font-semibold ${headingClass}`}
              >
                Study Subject
              </label>

              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                disabled={isRunning}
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

            <div className="flex flex-col items-center py-4">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <svg
                  viewBox="0 0 260 260"
                  className="h-full w-full -rotate-90"
                >
                  <circle
                    cx="130"
                    cy="130"
                    r="112"
                    stroke={dark ? "#1E293B" : "#E2E8F0"}
                    strokeWidth="10"
                    fill="none"
                  />

                  <circle
                    cx="130"
                    cy="130"
                    r="112"
                    stroke="#2563EB"
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 112}
                    strokeDashoffset={
                      2 * Math.PI * 112 * (1 - progress / 100)
                    }
                    className="transition-all duration-1000"
                  />
                </svg>

                <div className="absolute text-center">
                  <p
                    className={`text-5xl font-black tabular-nums sm:text-6xl ${headingClass}`}
                  >
                    {timeText}
                  </p>

                  <p
                    className={`mt-3 text-xs font-bold uppercase tracking-[0.2em] ${
                      isBreak ? "text-emerald-500" : "text-blue-500"
                    }`}
                  >
                    {isBreak
                      ? "BREAK TIME"
                      : isRunning
                        ? "FOCUS TIME"
                        : "READY"}
                  </p>
                </div>
              </div>

              {mode === "pomodoro" && (
                <p className={`mt-4 text-sm ${mutedClass}`}>
                  {isBreak
                    ? "Take a short break and recharge."
                    : "25 minutes focus • 5 minutes break"}
                </p>
              )}

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {!isRunning ? (
                  <button
                    onClick={startTimer}
                    disabled={remainingSeconds <= 0 || saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Play size={19} fill="currentColor" />
                    {remainingSeconds === totalSeconds
                      ? "Start Timer"
                      : "Resume"}
                  </button>
                ) : (
                  <button
                    onClick={pauseTimer}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-7 py-3.5 font-bold text-white transition hover:bg-amber-400"
                  >
                    <Pause size={19} fill="currentColor" />
                    Pause
                  </button>
                )}

                <button
                  onClick={resetTimer}
                  disabled={saving}
                  className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3.5 font-bold transition ${
                    dark
                      ? "border-white/10 text-slate-300 hover:bg-white/5"
                      : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <RotateCcw size={18} />
                  Reset
                </button>
              </div>

              {mode === "custom" &&
                elapsedSecondsRef.current > 0 &&
                !isRunning && (
                  <button
                    onClick={finishSession}
                    disabled={saving}
                    className="mt-4 text-sm font-bold text-blue-500 hover:text-blue-400"
                  >
                    Finish &amp; Save Session
                  </button>
                )}

              {saving && (
                <div
                  className={`mt-4 flex items-center gap-2 text-sm ${mutedClass}`}
                >
                  <Loader2 size={16} className="animate-spin" />
                  Saving study session...
                </div>
              )}
            </div>
          </section>

          <section className={`rounded-3xl border p-6 ${cardClass}`}>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <History size={21} />
              </div>

              <div>
                <h2 className={`text-xl font-bold ${headingClass}`}>
                  Recent Sessions
                </h2>
                <p className={`mt-1 text-xs ${mutedClass}`}>
                  Your latest saved study sessions.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-40 items-center justify-center">
                <Loader2
                  size={25}
                  className="animate-spin text-blue-500"
                />
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-12 text-center">
                <Clock3
                  size={35}
                  className={`mx-auto ${mutedClass}`}
                />
                <p className={`mt-4 font-bold ${headingClass}`}>
                  No Sessions Yet
                </p>
                <p className={`mt-2 text-sm ${mutedClass}`}>
                  Your completed study sessions will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => {
                  const subject = subjects.find(
                    (item) => item.id === session.subject_id
                  );

                  return (
                    <div
                      key={session.id}
                      className={`rounded-xl border p-4 ${
                        dark
                          ? "border-white/10 bg-[#050B18]"
                          : "border-slate-100 bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                            <BookOpen size={18} />
                          </div>

                          <div className="min-w-0">
                            <p
                              className={`truncate text-sm font-bold ${headingClass}`}
                            >
                              {subject?.name || "General Study"}
                            </p>

                            <p className={`mt-1 text-xs ${mutedClass}`}>
                              {new Date(
                                session.studied_at
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="font-black text-blue-500">
                            {formatDuration(session.duration_minutes)}
                          </p>

                          <p
                            className={`mt-1 text-[10px] uppercase ${mutedClass}`}
                          >
                            {session.session_type || "custom"}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer dark={dark} />
    </div>
  );
}

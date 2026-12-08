
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Target,
  Clock,
  CalendarDays,
  CheckCircle2,
  Trash2,
  Pencil,
  X,
  TrendingUp,
  Trophy,
  BookOpen,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTheme } from "@/hooks/useTheme";
import { createClient } from "@/lib/supabase/client";

type StudyGoal = {
  id: string;
  user_id: string;
  title: string;
  target_minutes: number;
  completed_minutes: number;
  deadline: string | null;
  created_at: string;
  session_minutes: number;
};

type StudySession = {
  duration_minutes: number;
  studied_at: string;
};

export default function GoalsPage() {
  const { dark, toggleTheme, mounted } = useTheme();
  const [supabase] = useState(() => createClient());

  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [targetHours, setTargetHours] = useState("10");
  const [completedHours, setCompletedHours] = useState("0");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  const loadGoals = useCallback(async (uid: string) => {
    setLoading(true);

    const [goalResult, sessionResult] = await Promise.all([
      supabase
        .from("study_goals")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false }),

      supabase
        .from("study_sessions")
        .select("duration_minutes, studied_at")
        .eq("user_id", uid)
        .order("studied_at", { ascending: true }),
    ]);

    if (goalResult.error) {
      console.error("Goals loading error:", goalResult.error);
      setError("Unable to load your study goals.");
      setGoals([]);
      setLoading(false);
      return;
    }

    if (sessionResult.error) {
      console.error("Study sessions loading error:", sessionResult.error);
      setError("Unable to load study session history.");
      setGoals([]);
      setLoading(false);
      return;
    }

    const allSessions = (sessionResult.data || []) as StudySession[];

    const calculatedGoals: StudyGoal[] = (goalResult.data || []).map(
      (goal) => {
        const createdTime = new Date(goal.created_at).getTime();

        const sessionMinutes = allSessions
          .filter(
            (session) =>
              new Date(session.studied_at).getTime() >= createdTime
          )
          .reduce(
            (total, session) => total + session.duration_minutes,
            0
          );

        return {
          ...goal,
          session_minutes: sessionMinutes,
        };
      }
    );

    setGoals(calculatedGoals);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        window.location.href = "/login";
        return;
      }

      setUserId(user.id);
      await loadGoals(user.id);
    };

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (!session?.user) {
        window.location.href = "/login";
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadGoals]);

  // Manual starting hours + all sessions recorded after goal creation.
  const getCompletedMinutes = (goal: StudyGoal) =>
    goal.completed_minutes + goal.session_minutes;

  const resetForm = () => {
    setTitle("");
    setTargetHours("10");
    setCompletedHours("0");
    setDeadline("");
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (goal: StudyGoal) => {
    setEditingId(goal.id);
    setTitle(goal.title);
    setTargetHours(String(goal.target_minutes / 60));

    // Keep the manually entered starting hours separate
    // from automatically recorded study sessions.
    setCompletedHours(String(goal.completed_minutes / 60));

    setDeadline(goal.deadline || "");
    setError("");
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a goal title.");
      return;
    }

    const target = Number(targetHours);
    const completed = Number(completedHours);

    if (
      !Number.isFinite(target) ||
      !Number.isFinite(completed) ||
      target <= 0 ||
      completed < 0
    ) {
      setError("Please enter valid study hours.");
      return;
    }

    if (completed > target) {
      setError("Completed hours cannot exceed the target hours.");
      return;
    }

    setSaving(true);
    setError("");

    const goalData = {
      user_id: userId,
      title: title.trim(),
      target_minutes: Math.round(target * 60),
      completed_minutes: Math.round(completed * 60),
      deadline: deadline || null,
    };

    try {
      if (editingId) {
        const { error: updateError } = await supabase
          .from("study_goals")
          .update(goalData)
          .eq("id", editingId)
          .eq("user_id", userId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("study_goals")
          .insert(goalData);

        if (insertError) throw insertError;
      }

      await loadGoals(userId);
      resetForm();
    } catch (err) {
      console.error("Goal save error:", err);
      setError("Unable to save your goal. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;

    const { error: deleteError } = await supabase
      .from("study_goals")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (deleteError) {
      alert("Unable to delete this goal.");
      return;
    }

    setGoals((previous) => previous.filter((goal) => goal.id !== id));
  };

  const updateProgress = async (goal: StudyGoal, hours: number) => {
    if (!Number.isFinite(hours) || hours < 0) return;

    const minutes = Math.round(hours * 60);
    const totalMinutes = minutes + goal.session_minutes;

    if (totalMinutes > goal.target_minutes) {
      alert(
        "Starting completed hours and recorded study time cannot exceed the target."
      );
      return;
    }

    const { error: updateError } = await supabase
      .from("study_goals")
      .update({ completed_minutes: minutes })
      .eq("id", goal.id)
      .eq("user_id", userId);

    if (updateError) {
      alert("Unable to update progress.");
      return;
    }

    setGoals((previous) =>
      previous.map((item) =>
        item.id === goal.id
          ? { ...item, completed_minutes: minutes }
          : item
      )
    );
  };

  const totalGoals = goals.length;

  const completedGoals = goals.filter(
    (goal) => getCompletedMinutes(goal) >= goal.target_minutes
  ).length;

  const totalTarget = goals.reduce(
    (sum, goal) => sum + goal.target_minutes,
    0
  );

  const totalCompleted = goals.reduce(
    (sum, goal) => sum + getCompletedMinutes(goal),
    0
  );

  const overallProgress = totalTarget
    ? Math.min(100, Math.round((totalCompleted / totalTarget) * 100))
    : 0;

  const cardClass = dark
    ? "border-white/10 bg-[#0B1427]"
    : "border-slate-200 bg-white";

  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  const inputClass = `w-full rounded-xl border px-4 py-3 outline-none transition focus:border-cyan-400 ${
    dark
      ? "border-white/10 bg-[#050B18] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
  }`;

  if (!mounted) {
    return <div className="min-h-screen bg-[#050B18]" />;
  }

  return (
    <div
      className={`min-h-screen ${
        dark ? "bg-[#050B18] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/features"
            className={`mb-6 inline-flex items-center gap-2 text-sm font-medium transition hover:text-cyan-500 ${mutedClass}`}
          >
            <ArrowLeft size={17} />
            Back to features
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-cyan-500">
                <Target size={17} />
                Your Learning Space
              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Study Goals
              </h1>

              <p className={`mt-2 ${mutedClass}`}>
                Set targets, track your study hours, and achieve your goals.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5"
            >
              <Plus size={19} />
              Create New Goal
            </button>
          </div>
        </div>

        {error && !showForm && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              <Target size={22} />
            </div>
            <p className={`text-sm ${mutedClass}`}>Total Goals</p>
            <h2 className="mt-1 text-3xl font-bold">{totalGoals}</h2>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 size={22} />
            </div>
            <p className={`text-sm ${mutedClass}`}>Completed Goals</p>
            <h2 className="mt-1 text-3xl font-bold">{completedGoals}</h2>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
              <Clock size={22} />
            </div>
            <p className={`text-sm ${mutedClass}`}>Combined Study Hours</p>
            <h2 className="mt-1 text-3xl font-bold">
              {(totalCompleted / 60).toFixed(1)}
            </h2>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
              <TrendingUp size={22} />
            </div>
            <p className={`text-sm ${mutedClass}`}>Overall Progress</p>
            <h2 className="mt-1 text-3xl font-bold">{overallProgress}%</h2>
          </div>
        </div>

        <section className={`mb-8 rounded-2xl border p-6 ${cardClass}`}>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Overall Goal Progress</h2>
              <p className={`mt-1 text-sm ${mutedClass}`}>
                Your combined study goal achievement
              </p>
            </div>
            <Trophy className="text-cyan-500" size={28} />
          </div>

          <div
            className={`h-3 overflow-hidden rounded-full ${
              dark ? "bg-white/10" : "bg-slate-100"
            }`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>

          <div className={`mt-3 flex justify-between text-sm ${mutedClass}`}>
            <span>{(totalCompleted / 60).toFixed(1)} hours completed</span>
            <span>{(totalTarget / 60).toFixed(1)} hours target</span>
          </div>
        </section>

        {showForm && (
          <section className={`mb-8 rounded-2xl border p-6 ${cardClass}`}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Study Goal" : "Create Study Goal"}
                </h2>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  Define your study target and deadline.
                </p>
              </div>

              <button
                onClick={resetForm}
                className={`rounded-lg p-2 transition ${
                  dark ? "hover:bg-white/10" : "hover:bg-slate-100"
                }`}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Goal Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Complete Mathematics Revision"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Target Study Hours
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={targetHours}
                  onChange={(e) => setTargetHours(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Starting Completed Hours
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={completedHours}
                  onChange={(e) => setCompletedHours(e.target.value)}
                  className={inputClass}
                  required
                />
                <p className={`mt-2 text-xs ${mutedClass}`}>
                  Optional starting progress before automatic tracking.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Deadline (Optional)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={new Date().toLocaleDateString("en-CA")}
                  className={inputClass}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500 md:col-span-2">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Goal"
                      : "Create Goal"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className={`rounded-xl border px-6 py-3 font-semibold ${
                    dark
                      ? "border-white/10 hover:bg-white/5"
                      : "border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">My Goals</h2>
              <p className={`mt-1 text-sm ${mutedClass}`}>
                Manage your personal study targets
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                dark
                  ? "bg-white/10 text-slate-300"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {totalGoals} Goals
            </span>
          </div>

          {loading ? (
            <div className={`rounded-2xl border p-12 text-center ${cardClass}`}>
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-cyan-500/20 border-t-cyan-500" />
              <p className={mutedClass}>Loading your goals...</p>
            </div>
          ) : goals.length === 0 ? (
            <div className={`rounded-2xl border p-12 text-center ${cardClass}`}>
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500">
                <BookOpen size={30} />
              </div>

              <h3 className="text-xl font-bold">No Study Goals Yet</h3>

              <p className={`mx-auto mt-2 max-w-md text-sm ${mutedClass}`}>
                Start building your learning journey by creating your first study goal.
              </p>

              <button
                onClick={openAddForm}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-semibold text-white"
              >
                <Plus size={18} />
                Create Your First Goal
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {goals.map((goal) => {
                const completedMinutes = getCompletedMinutes(goal);

                const progress = Math.min(
                  100,
                  Math.round(
                    (completedMinutes / goal.target_minutes) * 100
                  )
                );

                const completed = completedMinutes >= goal.target_minutes;

                return (
                  <article
                    key={goal.id}
                    className={`rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-xl ${cardClass}`}
                  >
                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                          {completed ? (
                            <Trophy size={23} />
                          ) : (
                            <Target size={23} />
                          )}
                        </div>

                        <div>
                          <h3 className="text-lg font-bold">{goal.title}</h3>
                          <p className={`mt-1 text-xs ${mutedClass}`}>
                            Created{" "}
                            {new Date(goal.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          completed
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-blue-500/10 text-blue-500"
                        }`}
                      >
                        {completed ? "Completed" : "In Progress"}
                      </span>
                    </div>

                    <div className="mb-3 flex items-center justify-between text-sm">
                      <span className={mutedClass}>Study Progress</span>
                      <span className="font-bold text-cyan-500">
                        {progress}%
                      </span>
                    </div>

                    <div
                      className={`h-3 overflow-hidden rounded-full ${
                        dark ? "bg-white/10" : "bg-slate-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className={`mt-3 flex justify-between text-sm ${mutedClass}`}>
                      <span>
                        {(completedMinutes / 60).toFixed(1)}h completed
                      </span>
                      <span>
                        {(goal.target_minutes / 60).toFixed(1)}h target
                      </span>
                    </div>

                    <p className={`mt-2 text-xs ${mutedClass}`}>
                      Includes automatically recorded Timer and Manual Study Time.
                    </p>

                    {goal.deadline && (
                      <div className={`mt-4 flex items-center gap-2 text-sm ${mutedClass}`}>
                        <CalendarDays size={16} />
                        Deadline:{" "}
                        {new Date(`${goal.deadline}T00:00:00`).toLocaleDateString()}
                      </div>
                    )}

                    <div className="mt-5">
                      <label className={`mb-2 block text-xs font-semibold ${mutedClass}`}>
                        Starting Completed Hours
                      </label>

                      <input
                        type="number"
                        min="0"
                        max={Math.max(
                          0,
                          (goal.target_minutes - goal.session_minutes) / 60
                        )}
                        step="0.1"
                        key={`${goal.id}-${goal.completed_minutes}`}
                        defaultValue={(goal.completed_minutes / 60).toFixed(1)}
                        onBlur={(e) => {
                          const value = Number(e.target.value);
                          if (Number.isFinite(value) && value >= 0) {
                            updateProgress(goal, value);
                          }
                        }}
                        className={inputClass}
                        aria-label={`Starting completed hours for ${goal.title}`}
                      />
                    </div>

                    <div
                      className={`mt-5 flex items-center justify-end gap-2 border-t pt-4 ${
                        dark ? "border-white/10" : "border-slate-100"
                      }`}
                    >
                      <button
                        onClick={() => openEditForm(goal)}
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                          dark
                            ? "text-slate-300 hover:bg-white/10"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer dark={dark} />
    </div>
  );
}

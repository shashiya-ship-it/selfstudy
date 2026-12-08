
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  CalendarDays,
  Clock,
  BookOpen,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  CalendarCheck,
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

type StudyPlan = {
  id: string;
  title: string;
  description: string | null;
  study_date: string;
  start_time: string;
  end_time: string;
  subject_id: string | null;
  subjects: { name: string; color: string } | null;
};

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTime(time: string) {
  const [hourString, minuteString] = time.split(":");

  const hour = Number(hourString);
  const minute = Number(minuteString);

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

export default function PlannerPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const supabase = createClient();

  const [userId, setUserId] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [studyDate, setStudyDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const [message, setMessage] = useState("");

  // Set today's date after the component mounts
  useEffect(() => {
    const today = getLocalDate(new Date());

    setSelectedDate(today);
    setStudyDate(today);
  }, []);

  const loadPlans = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("study_plans")
      .select(`
        id,
        title,
        description,
        study_date,
        start_time,
        end_time,
        subject_id,
        subjects (
          name,
          color
        )
      `)
      .eq("user_id", id)
      .order("study_date", { ascending: true })
      .order("start_time", { ascending: true });

    if (error) {
      setMessage(error.message);
      return;
    }

    setPlans((data || []) as unknown as StudyPlan[]);
  }, [supabase]);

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

      const [subjectResult, planResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", user.id)
          .order("name"),

        supabase
          .from("study_plans")
          .select(`
            id,
            title,
            description,
            study_date,
            start_time,
            end_time,
            subject_id,
            subjects (
              name,
              color
            )
          `)
          .eq("user_id", user.id)
          .order("study_date", { ascending: true })
          .order("start_time", { ascending: true }),
      ]);

      if (!active) return;

      if (subjectResult.error) {
        setMessage(subjectResult.error.message);
      } else {
        setSubjects(subjectResult.data || []);
      }

      if (planResult.error) {
        setMessage(planResult.error.message);
      } else {
        setPlans((planResult.data || []) as unknown as StudyPlan[]);
      }

      setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setSubjectId("");
    setStudyDate(selectedDate);
    setStartTime("09:00");
    setEndTime("10:00");
    setEditingId(null);
    setShowForm(false);
  }

  function openNewForm() {
    resetForm();
    setStudyDate(selectedDate);
    setShowForm(true);
    setMessage("");
  }

  function startEdit(plan: StudyPlan) {
    setTitle(plan.title);
    setDescription(plan.description || "");
    setSubjectId(plan.subject_id || "");
    setStudyDate(plan.study_date);
    setStartTime(plan.start_time.slice(0, 5));
    setEndTime(plan.end_time.slice(0, 5));
    setEditingId(plan.id);
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId || !title.trim() || !studyDate) return;

    if (endTime <= startTime) {
      setMessage("End time must be later than start time.");
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      subject_id: subjectId || null,
      study_date: studyDate,
      start_time: startTime,
      end_time: endTime,
    };

    if (editingId) {
      const { error } = await supabase
        .from("study_plans")
        .update(payload)
        .eq("id", editingId)
        .eq("user_id", userId);

      if (error) {
        setMessage(error.message);
      } else {
        await loadPlans(userId);
        setSelectedDate(studyDate);
        resetForm();
        setMessage("Study schedule updated successfully.");
      }
    } else {
      const { error } = await supabase
        .from("study_plans")
        .insert({
          ...payload,
          user_id: userId,
        });

      if (error) {
        setMessage(error.message);
      } else {
        await loadPlans(userId);
        setSelectedDate(studyDate);
        resetForm();
        setMessage("Study schedule created successfully.");
      }
    }

    setSaving(false);
  }

  async function deletePlan(id: string) {
    if (!window.confirm("Are you sure you want to delete this schedule?")) {
      return;
    }

    const { error } = await supabase
      .from("study_plans")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setPlans((current) => current.filter((plan) => plan.id !== id));
    setMessage("Study schedule deleted successfully.");
  }

  const filteredPlans = plans.filter(
    (plan) => plan.study_date === selectedDate
  );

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

  return (
    <div className={dark ? "min-h-screen bg-[#050B18]" : "min-h-screen bg-slate-50"}>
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

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
                STUDY MANAGEMENT
              </p>

              <h1 className={`mt-2 text-3xl font-black sm:text-4xl ${headingClass}`}>
                Study Planner
              </h1>

              <p className={`mt-2 text-sm ${mutedClass}`}>
                Plan your study sessions and manage your daily schedule.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <Plus size={19} />
              Add Schedule
            </button>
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

        {showForm && (
          <section className={`mb-8 rounded-2xl border p-6 ${cardClass}`}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className={`text-xl font-bold ${headingClass}`}>
                {editingId ? "Edit Study Schedule" : "Create Study Schedule"}
              </h2>

              <button
                onClick={resetForm}
                aria-label="Close form"
                className={`rounded-lg p-2 ${mutedClass} hover:bg-white/10`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Schedule Title
                </label>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Mathematics Revision"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Select Subject
                </label>

                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className={inputClass}
                >
                  <option value="">No subject selected</option>

                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>

                {subjects.length === 0 && (
                  <p className={`mt-2 text-xs ${mutedClass}`}>
                    Create a subject first in My Subjects.
                  </p>
                )}
              </div>

              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Study Date
                </label>

                <input
                  type="date"
                  value={studyDate}
                  onChange={(e) => setStudyDate(e.target.value)}
                  required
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
                  required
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
                  required
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Description (Optional)
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details about this study session..."
                  rows={3}
                  maxLength={500}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving || !title.trim() || !studyDate}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Schedule"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className={`rounded-xl border px-6 py-3 text-sm font-bold ${
                    dark
                      ? "border-white/10 text-slate-300 hover:bg-white/5"
                      : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className={`mb-8 rounded-2xl border p-5 ${cardClass}`}>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className={`font-bold ${headingClass}`}>
                Select Study Date
              </h2>

              <p className={`text-xs ${mutedClass}`}>
                View your schedules for a specific date.
              </p>
            </div>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className={inputClass}
          />
        </section>

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-bold ${headingClass}`}>
              Daily Schedule
            </h2>

            <p className={`mt-1 text-sm ${mutedClass}`}>
              {selectedDate}
            </p>
          </div>

          <span className="rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-500">
            {filteredPlans.length} Sessions
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 size={30} className="animate-spin text-blue-500" />
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className={`rounded-3xl border px-6 py-16 text-center ${cardClass}`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
              <CalendarCheck size={30} />
            </div>

            <h3 className={`mt-5 text-xl font-bold ${headingClass}`}>
              No Study Sessions
            </h3>

            <p className={`mx-auto mt-2 max-w-sm text-sm ${mutedClass}`}>
              You have no study sessions planned for this date. Create a schedule to get started.
            </p>

            <button
              onClick={openNewForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Plus size={18} />
              Add Your First Schedule
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPlans.map((plan) => (
              <article
                key={plan.id}
                className={`rounded-2xl border p-5 transition hover:border-blue-500/30 ${cardClass}`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                      <BookOpen size={23} />
                    </div>

                    <div>
                      <h3 className={`text-lg font-bold ${headingClass}`}>
                        {plan.title}
                      </h3>

                      <div className={`mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs ${mutedClass}`}>
                        <span className="flex items-center gap-1.5">
                          <Clock size={14} />
                          {formatTime(plan.start_time)} – {formatTime(plan.end_time)}
                        </span>

                        {plan.subjects && (
                          <span className="flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: plan.subjects.color }}
                            />
                            {plan.subjects.name}
                          </span>
                        )}
                      </div>

                      {plan.description && (
                        <p className={`mt-3 text-sm ${mutedClass}`}>
                          {plan.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 sm:shrink-0">
                    <button
                      onClick={() => startEdit(plan)}
                      aria-label="Edit schedule"
                      className={`rounded-lg p-2.5 ${mutedClass} transition hover:bg-blue-500/10 hover:text-blue-500`}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => deletePlan(plan.id)}
                      aria-label="Delete schedule"
                      className="rounded-lg p-2.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer dark={dark} />
    </div>
  );
}

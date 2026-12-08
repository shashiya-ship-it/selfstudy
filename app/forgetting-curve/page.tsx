
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/hooks/useTheme";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ForgettingCurveChart, {
  type CurvePoint,
} from "@/components/forgetting-curve/ForgettingCurveChart";

type Subject = {
  id: string;
  name: string;
  color?: string | null;
};

type Topic = {
  id: string;
  subject_id: string;
  topic_name: string;
  description: string | null;
  created_at: string;
};

type StudyLog = {
  id: string;
  topic_id: string;
  activity_type: "study" | "revision";
  memory_level: number;
  studied_at: string;
  notes: string | null;
};

const ratingLabels: Record<number, string> = {
  1: "Very Difficult",
  2: "Difficult",
  3: "Moderate",
  4: "Good",
  5: "Excellent",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* Calculate estimated memory retention at a particular time. */
function calculateRetentionAt(
  logs: StudyLog[],
  targetDate: Date
): number {
  const latestLog = [...logs]
    .filter(
      (log) => new Date(log.studied_at).getTime() <= targetDate.getTime()
    )
    .sort(
      (a, b) =>
        new Date(b.studied_at).getTime() -
        new Date(a.studied_at).getTime()
    )[0];

  if (!latestLog) return 0;

  const activityDate = new Date(latestLog.studied_at);

  const daysSince = Math.max(
    0,
    (targetDate.getTime() - activityDate.getTime()) /
      (1000 * 60 * 60 * 24)
  );

  const startingMemory = latestLog.memory_level * 20;

  const decayRate =
    0.17 - latestLog.memory_level * 0.018;

  const retention =
    startingMemory * Math.exp(-decayRate * daysSince);

  return Number(
    Math.max(0, Math.min(100, retention)).toFixed(1)
  );
}

/* Build 30 days of history and 30 days of future prediction. */
function buildCurve(
  logs: StudyLog[],
  today: string
): CurvePoint[] {
  if (!logs.length || !today) return [];

  const sorted = [...logs].sort(
    (a, b) =>
      new Date(a.studied_at).getTime() -
      new Date(b.studied_at).getTime()
  );

  const todayDate = new Date(`${today}T12:00:00`);

  const firstDate = new Date(sorted[0].studied_at);
  firstDate.setHours(0, 0, 0, 0);

  const historyStart = new Date(todayDate);
  historyStart.setDate(historyStart.getDate() - 29);
  historyStart.setHours(0, 0, 0, 0);

  const startDate =
    firstDate > historyStart ? firstDate : historyStart;

  const endDate = new Date(todayDate);
  endDate.setDate(endDate.getDate() + 30);
  endDate.setHours(12, 0, 0, 0);

  const points: CurvePoint[] = [];
  const cursor = new Date(startDate);
  cursor.setHours(12, 0, 0, 0);

  while (cursor <= endDate) {
    const currentDay = new Date(cursor);

    const retention = calculateRetentionAt(
      sorted,
      currentDay
    );

    points.push({
      day: cursor.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      retention,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return points;
}

export default function ForgettingCurvePage() {
  const router = useRouter();

  const { dark, toggleTheme, mounted } = useTheme();

  const [supabase] = useState(() => createClient());

  const [userId, setUserId] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [logs, setLogs] = useState<StudyLog[]>([]);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");

  const [topicName, setTopicName] = useState("");
  const [topicDescription, setTopicDescription] = useState("");
  const [editingTopicId, setEditingTopicId] = useState("");

  const [activityType, setActivityType] = useState<
    "study" | "revision"
  >("study");

  const [memoryLevel, setMemoryLevel] = useState(3);
  const [studyDate, setStudyDate] = useState("");
  const [studyNotes, setStudyNotes] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingTopic, setSavingTopic] = useState(false);
  const [savingLog, setSavingLog] = useState(false);
  const [deletingTopicId, setDeletingTopicId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [today, setToday] = useState("");

  const loadData = useCallback(
    async (currentUserId: string) => {
      const [
        subjectResult,
        topicResult,
        logResult,
      ] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", currentUserId)
          .order("name"),

        supabase
          .from("study_topics")
          .select("*")
          .eq("user_id", currentUserId)
          .order("created_at", { ascending: false }),

        supabase
          .from("topic_study_logs")
          .select("*")
          .eq("user_id", currentUserId)
          .order("studied_at", { ascending: false }),
      ]);

      if (subjectResult.error) throw subjectResult.error;
      if (topicResult.error) throw topicResult.error;
      if (logResult.error) throw logResult.error;

      const subjectData =
        (subjectResult.data || []) as Subject[];

      const topicData =
        (topicResult.data || []) as Topic[];

      const logData =
        (logResult.data || []) as StudyLog[];

      setSubjects(subjectData);
      setTopics(topicData);
      setLogs(logData);

      setSelectedSubject((current) => {
        if (
          current &&
          subjectData.some((item) => item.id === current)
        ) {
          return current;
        }

        return subjectData[0]?.id || "";
      });

      setSelectedTopic((current) => {
        if (
          current &&
          topicData.some((item) => item.id === current)
        ) {
          return current;
        }

        return "";
      });
    },
    [supabase]
  );

  useEffect(() => {
    const localToday = getLocalDateString();

    setToday(localToday);
    setStudyDate(localToday);

    let active = true;

    async function initialize() {
      const { data, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !data.user) {
        router.push("/login");
        return;
      }

      setUserId(data.user.id);

      try {
        await loadData(data.user.id);
      } catch (loadError) {
        console.error(loadError);

        setError(
          "Unable to load your study topics. Please refresh the page."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session?.user) {
          router.push("/login");
        }
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, router, loadData]);

  const subjectTopics = useMemo(
    () =>
      topics.filter(
        (topic) => topic.subject_id === selectedSubject
      ),
    [topics, selectedSubject]
  );

  const visibleTopics = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    if (!term) return subjectTopics;

    return subjectTopics.filter(
      (topic) =>
        topic.topic_name.toLowerCase().includes(term) ||
        (topic.description || "").toLowerCase().includes(term)
    );
  }, [subjectTopics, searchTerm]);

  const activeTopic = topics.find(
    (topic) => topic.id === selectedTopic
  );

  const topicLogs = useMemo(
    () =>
      logs
        .filter((log) => log.topic_id === selectedTopic)
        .sort(
          (a, b) =>
            new Date(b.studied_at).getTime() -
            new Date(a.studied_at).getTime()
        ),
    [logs, selectedTopic]
  );

  const curveData = useMemo(
    () => buildCurve(topicLogs, today),
    [topicLogs, today]
  );

  const currentRetention = useMemo(() => {
    if (!today || !topicLogs.length) return 0;

    return calculateRetentionAt(
      topicLogs,
      new Date(`${today}T23:59:59`)
    );
  }, [topicLogs, today]);

  const revisionCount = topicLogs.filter(
    (log) => log.activity_type === "revision"
  ).length;

  async function saveTopic() {
    if (!userId || !selectedSubject || !topicName.trim()) {
      setError(
        "Please select a subject and enter a topic name."
      );
      return;
    }

    setSavingTopic(true);
    setError("");
    setMessage("");

    const payload = {
      topic_name: topicName.trim(),
      description: topicDescription.trim() || null,
    };

    try {
      if (editingTopicId) {
        const { error: updateError } = await supabase
          .from("study_topics")
          .update(payload)
          .eq("id", editingTopicId)
          .eq("user_id", userId);

        if (updateError) throw updateError;

        setTopics((current) =>
          current.map((topic) =>
            topic.id === editingTopicId
              ? { ...topic, ...payload }
              : topic
          )
        );

        setMessage("Topic updated successfully.");
      } else {
        const { data, error: insertError } = await supabase
          .from("study_topics")
          .insert({
            ...payload,
            user_id: userId,
            subject_id: selectedSubject,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        setTopics((current) => [
          data as Topic,
          ...current,
        ]);

        setSelectedTopic(data.id);
        setActivityType("study");

        setMessage("Topic added successfully.");
      }

      setTopicName("");
      setTopicDescription("");
      setEditingTopicId("");
    } catch (saveError) {
      console.error(saveError);

      setError(
        "Unable to save this topic. Please try again."
      );
    } finally {
      setSavingTopic(false);
    }
  }

  function startEditing(topic: Topic) {
    setEditingTopicId(topic.id);
    setTopicName(topic.topic_name);
    setTopicDescription(topic.description || "");
    setSelectedTopic(topic.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEditing() {
    setEditingTopicId("");
    setTopicName("");
    setTopicDescription("");
  }

  async function deleteTopic(topic: Topic) {
    const confirmed = window.confirm(
      `Delete "${topic.topic_name}" and its study history? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingTopicId(topic.id);
    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("study_topics")
      .delete()
      .eq("id", topic.id)
      .eq("user_id", userId);

    if (deleteError) {
      setError(
        "Unable to delete this topic. Please try again."
      );

      setDeletingTopicId("");
      return;
    }

    setTopics((current) =>
      current.filter((item) => item.id !== topic.id)
    );

    setLogs((current) =>
      current.filter((item) => item.topic_id !== topic.id)
    );

    if (selectedTopic === topic.id) {
      setSelectedTopic("");
    }

    if (editingTopicId === topic.id) {
      cancelEditing();
    }

    setMessage("Topic deleted successfully.");
    setDeletingTopicId("");
  }

  async function saveStudyLog() {
    if (!userId || !selectedTopic || !studyDate) {
      setError(
        "Please select a topic and activity date."
      );
      return;
    }

    setSavingLog(true);
    setError("");
    setMessage("");

    const selectedDate = new Date(
      `${studyDate}T12:00:00`
    );

    const { data, error: insertError } = await supabase
      .from("topic_study_logs")
      .insert({
        user_id: userId,
        topic_id: selectedTopic,
        activity_type: activityType,
        memory_level: memoryLevel,
        studied_at: selectedDate.toISOString(),
        notes: studyNotes.trim() || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error(insertError);

      setError(
        "Unable to save this study activity. Please try again."
      );

      setSavingLog(false);
      return;
    }

    setLogs((current) => [
      data as StudyLog,
      ...current,
    ]);

    setStudyNotes("");
    setMemoryLevel(3);
    setActivityType("revision");

    setMessage(
      activityType === "revision"
        ? "Revision recorded. Your topic curve has been updated."
        : "Study activity recorded. Your topic curve has been updated."
    );

    setSavingLog(false);
  }

  async function deleteLog(log: StudyLog) {
    const confirmed = window.confirm(
      "Delete this study activity?"
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("topic_study_logs")
      .delete()
      .eq("id", log.id)
      .eq("user_id", userId);

    if (deleteError) {
      setError("Unable to delete this activity.");
      return;
    }

    setLogs((current) =>
      current.filter((item) => item.id !== log.id)
    );

    setMessage("Study activity deleted.");
  }

  const pageBg = dark
    ? "bg-[#050B18] text-white"
    : "bg-slate-50 text-slate-900";

  const panel = dark
    ? "border-white/[0.08] bg-[#0B1426]"
    : "border-slate-200 bg-white";

  const muted = dark
    ? "text-slate-400"
    : "text-slate-500";

  const inputClass = dark
    ? "border-white/10 bg-[#07101F] text-white placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400";

  const buttonSecondary = dark
    ? "border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";

  if (!mounted || loading) {
    return (
      <main className={`min-h-screen ${pageBg}`}>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />

            <p className={`mt-4 text-sm ${muted}`}>
              Loading your study space...
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`min-h-screen ${pageBg}`}>
      <Navbar
        dark={dark}
        onThemeToggle={toggleTheme}
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className={`mb-4 inline-flex items-center gap-2 text-sm transition hover:text-sky-400 ${muted}`}
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-400">
                <TrendingUp size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Forgetting Curve
                </h1>

                <p className={`mt-1 text-sm ${muted}`}>
                  Track your memory and plan smarter revisions.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-400">
              <Sparkles
                className="mr-1 inline"
                size={13}
              />
              Smart Revision
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* LEFT: SUBJECTS AND TOPICS */}

          <aside className="space-y-5">
            <section className={`rounded-2xl border p-5 ${panel}`}>
              <div className="mb-4 flex items-center gap-2">
                <BookOpen
                  className="text-sky-400"
                  size={19}
                />

                <h2 className="font-semibold">
                  Select Subject
                </h2>
              </div>

              {subjects.length === 0 ? (
                <div className={`rounded-xl border border-dashed p-4 text-sm ${muted}`}>
                  No subjects found. Add a subject from My Subjects first.

                  <Link
                    href="/subjects"
                    className="mt-3 inline-block font-semibold text-sky-400 hover:underline"
                  >
                    Go to My Subjects
                  </Link>
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={selectedSubject}
                    onChange={(event) => {
                      setSelectedSubject(event.target.value);
                      setSelectedTopic("");
                      cancelEditing();
                    }}
                    className={`w-full appearance-none rounded-xl border px-4 py-3 pr-10 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                  >
                    {subjects.map((subject) => (
                      <option
                        key={subject.id}
                        value={subject.id}
                      >
                        {subject.name}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    className={`pointer-events-none absolute right-3 top-3.5 ${muted}`}
                    size={17}
                  />
                </div>
              )}
            </section>

            <section className={`rounded-2xl border p-5 ${panel}`}>
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="font-semibold">
                  My Topics
                </h2>

                <span className={`text-xs ${muted}`}>
                  {subjectTopics.length} topics
                </span>
              </div>

              <div className="relative mb-4">
                <Search
                  className={`absolute left-3 top-3 ${muted}`}
                  size={16}
                />

                <input
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  placeholder="Search topics..."
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                />
              </div>

              <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
                {visibleTopics.length === 0 ? (
                  <p className={`rounded-xl border border-dashed p-4 text-center text-sm ${muted}`}>
                    {subjectTopics.length === 0
                      ? "No topics added for this subject yet."
                      : "No matching topics found."}
                  </p>
                ) : (
                  visibleTopics.map((topic) => {
                    const active =
                      selectedTopic === topic.id;

                    const count = logs.filter(
                      (log) => log.topic_id === topic.id
                    ).length;

                    return (
                      <div
                        key={topic.id}
                        className={`group flex items-center gap-2 rounded-xl border p-3 transition ${
                          active
                            ? "border-sky-400/40 bg-sky-400/10"
                            : dark
                              ? "border-white/[0.06] hover:border-white/15 hover:bg-white/[0.03]"
                              : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTopic(topic.id);
                            setActivityType("revision");
                            setError("");
                            setMessage("");
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="block truncate text-sm font-medium">
                            {topic.topic_name}
                          </span>

                          <span className={`mt-1 block text-xs ${muted}`}>
                            {count} study activities
                          </span>
                        </button>

                        <button
                          type="button"
                          title="Edit topic"
                          onClick={() => startEditing(topic)}
                          className="rounded-lg p-2 opacity-70 transition hover:bg-sky-500/10 hover:text-sky-400 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          title="Delete topic"
                          disabled={deletingTopicId === topic.id}
                          onClick={() => deleteTopic(topic)}
                          className="rounded-lg p-2 text-red-400 opacity-70 transition hover:bg-red-500/10 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            <section className={`rounded-2xl border p-5 ${panel}`}>
              <div className="mb-4 flex items-center gap-2">
                {editingTopicId ? (
                  <Edit3
                    className="text-sky-400"
                    size={18}
                  />
                ) : (
                  <Plus
                    className="text-sky-400"
                    size={19}
                  />
                )}

                <h2 className="font-semibold">
                  {editingTopicId
                    ? "Edit Topic"
                    : "Add New Topic"}
                </h2>
              </div>

              <div className="space-y-3">
                <input
                  value={topicName}
                  onChange={(event) =>
                    setTopicName(event.target.value)
                  }
                  placeholder="Topic name"
                  maxLength={100}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                />

                <textarea
                  value={topicDescription}
                  onChange={(event) =>
                    setTopicDescription(event.target.value)
                  }
                  placeholder="Description (optional)"
                  rows={3}
                  maxLength={500}
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                />

                <button
                  type="button"
                  onClick={saveTopic}
                  disabled={
                    savingTopic ||
                    !selectedSubject ||
                    !topicName.trim()
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingTopic ? (
                    "Saving..."
                  ) : editingTopicId ? (
                    <>
                      <Check size={16} />
                      Update Topic
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Add Topic
                    </>
                  )}
                </button>

                {editingTopicId && (
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className={`w-full rounded-xl border px-4 py-2.5 text-sm ${buttonSecondary}`}
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </section>
          </aside>

          {/* RIGHT: SELECTED TOPIC CURVE */}

          <div className="space-y-5">
            {!activeTopic ? (
              <section className={`flex min-h-[430px] flex-col items-center justify-center rounded-2xl border p-8 text-center ${panel}`}>
                <div className="mb-4 rounded-2xl bg-sky-500/10 p-5 text-sky-400">
                  <BookOpen size={34} />
                </div>

                <h2 className="text-xl font-semibold">
                  Select a Topic
                </h2>

                <p className={`mt-2 max-w-sm text-sm leading-6 ${muted}`}>
                  Choose a topic from the list or add a new topic to view its individual forgetting curve and revision history.
                </p>
              </section>
            ) : (
              <>
                {/* TOPIC SUMMARY */}

                <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className={`mb-1 text-xs font-semibold uppercase tracking-wider ${muted}`}>
                        Selected Topic
                      </p>

                      <h2 className="text-xl font-bold sm:text-2xl">
                        {activeTopic.topic_name}
                      </h2>

                      {activeTopic.description && (
                        <p className={`mt-2 max-w-xl text-sm ${muted}`}>
                          {activeTopic.description}
                        </p>
                      )}
                    </div>

                    <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-400">
                      Individual Curve
                    </span>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className={`rounded-xl p-4 ${dark ? "bg-white/[0.04]" : "bg-slate-50"}`}>
                      <p className={`text-xs ${muted}`}>
                        Estimated Retention
                      </p>

                      <p className="mt-1 text-2xl font-bold text-sky-400">
                        {topicLogs.length
                          ? `${currentRetention.toFixed(1)}%`
                          : "—"}
                      </p>
                    </div>

                    <div className={`rounded-xl p-4 ${dark ? "bg-white/[0.04]" : "bg-slate-50"}`}>
                      <p className={`text-xs ${muted}`}>
                        Total Activities
                      </p>

                      <p className="mt-1 text-2xl font-bold">
                        {topicLogs.length}
                      </p>
                    </div>

                    <div className={`rounded-xl p-4 ${dark ? "bg-white/[0.04]" : "bg-slate-50"}`}>
                      <p className={`text-xs ${muted}`}>
                        Revisions
                      </p>

                      <p className="mt-1 text-2xl font-bold">
                        {revisionCount}
                      </p>
                    </div>
                  </div>
                </section>

                {/* MEMORY CURVE */}

                <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">
                        Memory Retention Curve
                      </h3>

                      <p className={`mt-1 text-xs ${muted}`}>
                        Estimated memory retention based on your study and revision records
                      </p>
                    </div>

                    <span className="rounded-lg bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-400">
                      0–100%
                    </span>
                  </div>

                  {curveData.length > 0 ? (
                    <ForgettingCurveChart
                      data={curveData}
                      dark={dark}
                    />
                  ) : (
                    <div className={`flex h-[250px] items-center justify-center rounded-xl border border-dashed text-center text-sm ${dark ? "border-white/10 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                      Record your first study activity to generate this curve.
                    </div>
                  )}

                  <p className={`mt-3 text-xs leading-5 ${muted}`}>
                    This is an estimated learning model, not a direct measurement of your actual memory. Recording revisions and memory ratings helps personalize the curve. The chart also forecasts the next 30 days.
                  </p>
                </section>

                {/* RECORD STUDY OR REVISION */}

                <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
                  <div className="mb-5 flex items-center gap-2">
                    <RefreshCw
                      className="text-sky-400"
                      size={19}
                    />

                    <div>
                      <h3 className="font-semibold">
                        Record Study / Revision
                      </h3>

                      <p className={`mt-1 text-xs ${muted}`}>
                        Every new record updates this topic's curve.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={`mb-2 block text-sm font-medium ${muted}`}>
                        Activity
                      </label>

                      <select
                        value={activityType}
                        onChange={(event) =>
                          setActivityType(
                            event.target.value as "study" | "revision"
                          )
                        }
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                      >
                        <option value="study">
                          First Study
                        </option>

                        <option value="revision">
                          Revision
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className={`mb-2 block text-sm font-medium ${muted}`}>
                        Activity Date
                      </label>

                      <input
                        type="date"
                        value={studyDate}
                        max={today || undefined}
                        onChange={(event) =>
                          setStudyDate(event.target.value)
                        }
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={`mb-3 block text-sm font-medium ${muted}`}>
                      How well do you remember this topic?
                    </label>

                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() =>
                            setMemoryLevel(rating)
                          }
                          className={`rounded-xl border px-2 py-3 text-center transition ${
                            memoryLevel === rating
                              ? "border-sky-400 bg-sky-500/15 text-sky-400"
                              : buttonSecondary
                          }`}
                        >
                          <span className="block text-lg font-bold">
                            {rating}
                          </span>

                          <span className="mt-1 block text-[10px] leading-3">
                            {ratingLabels[rating]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className={`mb-2 block text-sm font-medium ${muted}`}>
                      Notes (Optional)
                    </label>

                    <textarea
                      value={studyNotes}
                      onChange={(event) =>
                        setStudyNotes(event.target.value)
                      }
                      rows={3}
                      placeholder="What did you revise? What was difficult?"
                      className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none focus:border-sky-400 ${inputClass}`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={saveStudyLog}
                    disabled={savingLog || !studyDate}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingLog ? (
                      "Saving Activity..."
                    ) : (
                      <>
                        <Check size={17} />
                        Save{" "}
                        {activityType === "revision"
                          ? "Revision"
                          : "Study Activity"}
                      </>
                    )}
                  </button>
                </section>

                {/* REVISION HISTORY */}

                <section className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">
                        Revision History
                      </h3>

                      <p className={`mt-1 text-xs ${muted}`}>
                        All study and revision activities for this topic
                      </p>
                    </div>

                    <span className={`text-xs ${muted}`}>
                      {topicLogs.length} records
                    </span>
                  </div>

                  {topicLogs.length === 0 ? (
                    <div className={`rounded-xl border border-dashed p-6 text-center text-sm ${muted}`}>
                      No study activities recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {topicLogs.map((log) => (
                        <div
                          key={log.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                            dark
                              ? "border-white/[0.07] bg-white/[0.02]"
                              : "border-slate-100 bg-slate-50"
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400">
                              {log.activity_type === "revision" ? (
                                <RefreshCw size={17} />
                              ) : (
                                <BookOpen size={17} />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-semibold">
                                {log.activity_type === "revision"
                                  ? "Revision"
                                  : "First Study"}
                              </p>

                              <p className={`mt-1 flex items-center gap-1 text-xs ${muted}`}>
                                <CalendarDays size={12} />
                                {formatDate(log.studied_at)}
                              </p>

                              {log.notes && (
                                <p className={`mt-2 break-words text-xs ${muted}`}>
                                  {log.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm font-bold text-sky-400">
                                {log.memory_level}/5
                              </p>

                              <p className={`text-[11px] ${muted}`}>
                                {ratingLabels[log.memory_level]}
                              </p>
                            </div>

                            <button
                              type="button"
                              title="Delete activity"
                              onClick={() => deleteLog(log)}
                              className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </div>

      <Footer dark={dark} />
    </main>
  );
}

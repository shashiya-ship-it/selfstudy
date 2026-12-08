
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Check,
  X,
  Pencil,
  Trash2,
  Loader2,
  ClipboardList,
  CalendarDays,
  BookOpen,
  Circle,
  CheckCircle2,
  AlertCircle,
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

type StudyTask = {
  id: string;
  title: string;
  completed: boolean;
  due_date: string | null;
  subject_id: string | null;
  priority: "low" | "medium" | "high";
  subjects: { name: string; color: string } | null;
};

export default function TasksPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const supabase = createClient();

  const [userId, setUserId] = useState("");
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [message, setMessage] = useState("");

  const loadTasks = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("tasks")
      .select(`
        id,
        title,
        completed,
        due_date,
        subject_id,
        priority,
        subjects (
          name,
          color
        )
      `)
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setTasks((data || []) as unknown as StudyTask[]);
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

      const [taskResult, subjectResult] = await Promise.all([
        supabase
          .from("tasks")
          .select(`
            id,
            title,
            completed,
            due_date,
            subject_id,
            priority,
            subjects (
              name,
              color
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", user.id)
          .order("name"),
      ]);

      if (!active) return;

      if (taskResult.error) {
        setMessage(taskResult.error.message);
      } else {
        setTasks((taskResult.data || []) as unknown as StudyTask[]);
      }

      if (subjectResult.error) {
        setMessage(subjectResult.error.message);
      } else {
        setSubjects(subjectResult.data || []);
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
    setSubjectId("");
    setDueDate("");
    setPriority("medium");
    setEditingId(null);
    setShowForm(false);
  }

  function openNewForm() {
    resetForm();
    setShowForm(true);
    setMessage("");
  }

  function startEdit(task: StudyTask) {
    setTitle(task.title);
    setSubjectId(task.subject_id || "");
    setDueDate(task.due_date || "");
    setPriority(task.priority || "medium");
    setEditingId(task.id);
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId || !title.trim()) return;

    setSaving(true);
    setMessage("");

    const payload = {
      title: title.trim(),
      subject_id: subjectId || null,
      due_date: dueDate || null,
      priority,
    };

    if (editingId) {
      const { error } = await supabase
        .from("tasks")
        .update(payload)
        .eq("id", editingId)
        .eq("user_id", userId);

      if (error) {
        setMessage(error.message);
      } else {
        await loadTasks(userId);
        resetForm();
        setMessage("Task updated successfully.");
      }
    } else {
      const { error } = await supabase
        .from("tasks")
        .insert({
          ...payload,
          user_id: userId,
          completed: false,
        });

      if (error) {
        setMessage(error.message);
      } else {
        await loadTasks(userId);
        resetForm();
        setMessage("Task created successfully.");
      }
    }

    setSaving(false);
  }

  async function toggleComplete(task: StudyTask) {
    const newValue = !task.completed;

    const { error } = await supabase
      .from("tasks")
      .update({ completed: newValue })
      .eq("id", task.id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? { ...item, completed: newValue }
          : item
      )
    );
  }

  async function deleteTask(id: string) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setTasks((current) => current.filter((task) => task.id !== id));
    setMessage("Task deleted successfully.");
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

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

  function priorityStyle(value: string) {
    if (value === "high") {
      return "bg-red-500/10 text-red-500";
    }
    if (value === "low") {
      return "bg-emerald-500/10 text-emerald-500";
    }
    return "bg-amber-500/10 text-amber-500";
  }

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
                My Tasks
              </h1>
              <p className={`mt-2 text-sm ${mutedClass}`}>
                Organize your work and stay on top of your study goals.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <Plus size={19} />
              Add Task
            </button>
          </div>
        </div>

        {message && (
          <div className={`mb-6 rounded-xl border p-4 text-sm ${
            dark
              ? "border-blue-400/20 bg-blue-400/10 text-blue-200"
              : "border-blue-200 bg-blue-50 text-blue-700"
          }`}>
            {message}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Tasks", value: tasks.length, icon: ClipboardList, color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "Pending", value: pendingCount, icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-500/10" },
            { label: "Completed", value: completedCount, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`rounded-2xl border p-5 ${cardClass}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${mutedClass}`}>{stat.label}</p>
                    <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {showForm && (
          <section className={`mb-8 rounded-2xl border p-6 ${cardClass}`}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className={`text-xl font-bold ${headingClass}`}>
                {editingId ? "Edit Task" : "Create New Task"}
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
                  Task Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter your task..."
                  required
                  maxLength={150}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Subject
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
              </div>

              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={`mb-3 block text-sm font-semibold ${headingClass}`}>
                  Priority
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["low", "medium", "high"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPriority(item)}
                      className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize transition ${
                        priority === item
                          ? item === "high"
                            ? "border-red-500 bg-red-500/10 text-red-500"
                            : item === "low"
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-500"
                              : "border-amber-500 bg-amber-500/10 text-amber-500"
                          : dark
                            ? "border-white/10 text-slate-400"
                            : "border-slate-200 text-slate-500"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving || !title.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Task"}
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

        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className={`text-xl font-bold ${headingClass}`}>Task List</h2>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              Manage your daily study tasks.
            </p>
          </div>

          <div className={`flex rounded-xl border p-1 ${cardClass}`}>
            {(["all", "pending", "completed"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs font-bold capitalize transition ${
                  filter === item
                    ? "bg-blue-600 text-white"
                    : mutedClass
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 size={30} className="animate-spin text-blue-500" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className={`rounded-3xl border px-6 py-16 text-center ${cardClass}`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
              <ClipboardList size={30} />
            </div>
            <h3 className={`mt-5 text-xl font-bold ${headingClass}`}>
              {filter === "all" ? "No Tasks Yet" : `No ${filter} Tasks`}
            </h3>
            <p className={`mx-auto mt-2 max-w-sm text-sm ${mutedClass}`}>
              {filter === "all"
                ? "Create your first task and start organizing your study activities."
                : "There are no tasks in this category right now."}
            </p>
            {filter === "all" && (
              <button
                onClick={openNewForm}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
              >
                <Plus size={18} />
                Create Your First Task
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <article
                key={task.id}
                className={`rounded-2xl border p-5 transition ${cardClass} ${
                  task.completed ? "opacity-75" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleComplete(task)}
                    aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
                    className={`mt-1 shrink-0 transition ${
                      task.completed
                        ? "text-emerald-500"
                        : mutedClass + " hover:text-blue-500"
                    }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 size={23} />
                    ) : (
                      <Circle size={23} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`font-bold ${
                        task.completed
                          ? "text-slate-500 line-through"
                          : headingClass
                      }`}>
                        {task.title}
                      </h3>

                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${priorityStyle(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>

                    <div className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs ${mutedClass}`}>
                      {task.subjects && (
                        <span className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: task.subjects.color }}
                          />
                          {task.subjects.name}
                        </span>
                      )}

                      {task.due_date && (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {task.due_date}
                        </span>
                      )}

                      {!task.subjects && !task.due_date && (
                        <span>General Task</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => startEdit(task)}
                      aria-label="Edit task"
                      className={`rounded-lg p-2 ${mutedClass} transition hover:bg-blue-500/10 hover:text-blue-500`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={17} />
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

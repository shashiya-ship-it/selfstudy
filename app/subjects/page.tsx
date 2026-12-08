
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  BookOpen,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTheme } from "@/hooks/useTheme";
import { createClient } from "@/lib/supabase/client";

type Subject = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

const subjectColors = [
  "#3B82F6",
  "#06B6D4",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#EF4444",
  "#64748B",
];

export default function SubjectsPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  const supabase = createClient();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [color, setColor] = useState(subjectColors[0]);
  const [message, setMessage] = useState("");

  const loadSubjects = useCallback(async (id: string) => {
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setSubjects((data || []) as Subject[]);
  }, [supabase]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        setMessage(error.message);
      } else {
        setSubjects((data || []) as Subject[]);
      }

      setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  function resetForm() {
    setName("");
    setColor(subjectColors[0]);
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(subject: Subject) {
    setName(subject.name);
    setColor(subject.color);
    setEditingId(subject.id);
    setShowForm(true);
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !userId) return;

    setSaving(true);
    setMessage("");

    if (editingId) {
      const { error } = await supabase
        .from("subjects")
        .update({
          name: name.trim(),
          color,
        })
        .eq("id", editingId)
        .eq("user_id", userId);

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Subject updated successfully.");
        await loadSubjects(userId);
        resetForm();
      }
    } else {
      const { error } = await supabase
        .from("subjects")
        .insert({
          user_id: userId,
          name: name.trim(),
          color,
        });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Subject added successfully.");
        await loadSubjects(userId);
        resetForm();
      }
    }

    setSaving(false);
  }

  async function deleteSubject(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subject?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setSubjects((current) => current.filter((subject) => subject.id !== id));
    setMessage("Subject deleted successfully.");
  }

  const pageBackground = dark ? "bg-[#050B18]" : "bg-slate-50";
  const headingColor = dark ? "text-white" : "text-slate-900";
  const mutedColor = dark ? "text-slate-400" : "text-slate-500";
  const cardBackground = dark
    ? "bg-[#0B1628] border-white/10"
    : "bg-white border-slate-200";

  return (
    <div className={`min-h-screen ${pageBackground}`}>
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            href="/features"
            className={`mb-6 inline-flex items-center gap-2 text-sm font-semibold ${mutedColor} hover:text-blue-500`}
          >
            <ArrowLeft size={17} />
            Back to features
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
                STUDY MANAGEMENT
              </p>
              <h1 className={`mt-2 text-3xl font-black sm:text-4xl ${headingColor}`}>
                My Subjects
              </h1>
              <p className={`mt-2 text-sm ${mutedColor}`}>
                Organize and manage all your study subjects in one place.
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
                setMessage("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              <Plus size={19} />
              Add Subject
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

        {showForm && (
          <div className={`mb-8 rounded-2xl border p-6 ${cardBackground}`}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className={`text-xl font-bold ${headingColor}`}>
                {editingId ? "Edit Subject" : "Create New Subject"}
              </h2>

              <button
                onClick={resetForm}
                className={`rounded-lg p-2 ${mutedColor} hover:bg-white/10`}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingColor}`}>
                  Subject Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter subject name"
                  required
                  maxLength={60}
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 ${
                    dark
                      ? "border-white/10 bg-[#050B18] text-white placeholder:text-slate-600"
                      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
                  }`}
                />
              </div>

              <div>
                <label className={`mb-3 block text-sm font-semibold ${headingColor}`}>
                  Choose Subject Color
                </label>

                <div className="flex flex-wrap gap-3">
                  {subjectColors.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setColor(item)}
                      aria-label={`Select color ${item}`}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                        color === item ? "ring-2 ring-offset-2 ring-blue-500" : ""
                      } ${dark ? "ring-offset-[#0B1628]" : "ring-offset-white"}`}
                      style={{ backgroundColor: item }}
                    >
                      {color === item && <Check size={18} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving || !name.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                      : "Create Subject"}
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
          </div>
        )}

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className={`text-xl font-bold ${headingColor}`}>
              All Subjects
            </h2>
            <p className={`mt-1 text-sm ${mutedColor}`}>
              {subjects.length} {subjects.length === 1 ? "subject" : "subjects"} created
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 size={30} className="animate-spin text-blue-500" />
          </div>
        ) : subjects.length === 0 ? (
          <div className={`rounded-3xl border px-6 py-16 text-center ${cardBackground}`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
              <BookOpen size={30} />
            </div>
            <h3 className={`mt-5 text-xl font-bold ${headingColor}`}>
              No Subjects Yet
            </h3>
            <p className={`mx-auto mt-2 max-w-sm text-sm ${mutedColor}`}>
              Start organizing your learning journey by creating your first subject.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
            >
              <Plus size={18} />
              Create Your First Subject
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                className={`group rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-xl ${cardBackground}`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${subject.color}20`,
                      color: subject.color,
                    }}
                  >
                    <BookOpen size={23} />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(subject)}
                      aria-label="Edit subject"
                      className={`rounded-lg p-2 ${mutedColor} transition hover:bg-blue-500/10 hover:text-blue-500`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => deleteSubject(subject.id)}
                      aria-label="Delete subject"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3 className={`mt-5 text-lg font-bold ${headingColor}`}>
                  {subject.name}
                </h3>

                <div className="mt-4 flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <span className={`text-xs ${mutedColor}`}>
                    Study Subject
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer dark={dark} />
    </div>
  );
}

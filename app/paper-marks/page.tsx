
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ChartNoAxesCombined,
  FileText,
  Plus,
  TrendingUp,
  X,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTheme } from "@/hooks/useTheme";
import { createClient } from "@/lib/supabase/client";

import SubjectAverageChart from "@/components/paper-marks/SubjectAverageChart";
import MarksCurveChart from "@/components/paper-marks/MarksCurveChart";
import MarksVsAverageChart from "@/components/paper-marks/MarksVsAverageChart";

type Subject = {
  id: string;
  name: string;
  color: string;
};

type PaperMark = {
  id: string;
  subject_id: string | null;
  paper_name: string;
  marks_obtained: number;
  total_marks: number;
  average_marks: number | null;
  paper_date: string;
  created_at: string;
};

const tabs = [
  {
    id: "comparison",
    label: "Subject Average Comparison",
    icon: ChartNoAxesCombined,
  },
  {
    id: "curve",
    label: "My Marks Curve",
    icon: TrendingUp,
  },
  {
    id: "average",
    label: "My Marks vs Average",
    icon: TrendingUp,
  },
  {
    id: "add",
    label: "Add Paper Marks",
    icon: Plus,
  },
  {
    id: "results",
    label: "My Paper Results",
    icon: FileText,
  },
];

export default function PaperMarksPage() {
  const { dark, toggleTheme, mounted } = useTheme();
  const supabase = createClient();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [marks, setMarks] = useState<PaperMark[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("comparison");
  const [selectedSubject, setSelectedSubject] = useState("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [paperName, setPaperName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [obtained, setObtained] = useState("");
  const [total, setTotal] = useState("100");
  const [average, setAverage] = useState("");
  const [paperDate, setPaperDate] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const cardClass = dark
    ? "border-white/10 bg-white/[0.04]"
    : "border-slate-200 bg-white";

  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  async function loadData() {
    setLoading(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      window.location.href = "/login";
      return;
    }

    const [subjectResult, marksResult] = await Promise.all([
      supabase
        .from("subjects")
        .select("id, name, color")
        .eq("user_id", user.id)
        .order("name"),

      supabase
        .from("self_paper_marks")
        .select("*")
        .eq("user_id", user.id)
        .order("paper_date", { ascending: true }),
    ]);

    if (!subjectResult.error) {
      setSubjects(subjectResult.data || []);
    }

    if (!marksResult.error) {
      setMarks(marksResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredMarks = useMemo(() => {
    return marks.filter((item) => {
      return (
        selectedSubject === "all" ||
        item.subject_id === selectedSubject
      );
    });
  }, [marks, selectedSubject]);

  const averagePercentage = useMemo(() => {
    if (!filteredMarks.length) return 0;

    const totalPercentage = filteredMarks.reduce(
      (sum, item) =>
        sum + (item.marks_obtained / item.total_marks) * 100,
      0
    );

    return totalPercentage / filteredMarks.length;
  }, [filteredMarks]);

  const highestMark = useMemo(() => {
    if (!filteredMarks.length) return 0;

    return Math.max(
      ...filteredMarks.map(
        (item) => (item.marks_obtained / item.total_marks) * 100
      )
    );
  }, [filteredMarks]);

  const subjectName = (id: string | null) => {
    return (
      subjects.find((subject) => subject.id === id)?.name ||
      "No Subject"
    );
  };

  function resetForm() {
    setEditingId(null);
    setPaperName("");
    setSubjectId(subjects[0]?.id || "");
    setObtained("");
    setTotal("100");
    setAverage("");
    setPaperDate(new Date().toISOString().split("T")[0]);
    setError("");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const obtainedNumber = Number(obtained);
    const totalNumber = Number(total);
    const averageNumber =
      average.trim() === "" ? null : Number(average);

    if (!paperName.trim() || !subjectId || !paperDate) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(obtainedNumber) ||
      !Number.isFinite(totalNumber) ||
      totalNumber <= 0 ||
      obtainedNumber < 0 ||
      obtainedNumber > totalNumber
    ) {
      setError("Please enter valid marks and total marks.");
      return;
    }

    if (
      averageNumber !== null &&
      (!Number.isFinite(averageNumber) ||
        averageNumber < 0 ||
        averageNumber > totalNumber)
    ) {
      setError("Paper average must be between 0 and total marks.");
      return;
    }

    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please sign in again.");
      setSaving(false);
      return;
    }

    const payload = {
      user_id: user.id,
      subject_id: subjectId,
      paper_name: paperName.trim(),
      marks_obtained: obtainedNumber,
      total_marks: totalNumber,
      average_marks: averageNumber,
      paper_date: paperDate,
    };

    const result = editingId
      ? await supabase
          .from("self_paper_marks")
          .update(payload)
          .eq("id", editingId)
          .eq("user_id", user.id)
      : await supabase
          .from("self_paper_marks")
          .insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    await loadData();
    resetForm();
    setActiveTab("results");
    setSaving(false);
  }

  function handleEdit(item: PaperMark) {
    setEditingId(item.id);
    setPaperName(item.paper_name);
    setSubjectId(item.subject_id || "");
    setObtained(String(item.marks_obtained));
    setTotal(String(item.total_marks));
    setAverage(
      item.average_marks === null
        ? ""
        : String(item.average_marks)
    );
    setPaperDate(item.paper_date);
    setError("");
    setActiveTab("add");
  }

  async function handleDelete(id: string) {
    if (
      !window.confirm(
        "Are you sure you want to delete this paper result?"
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("self_paper_marks")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    setMarks((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  if (!mounted) {
    return <div className="min-h-screen bg-[#050B18]" />;
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark
          ? "bg-[#050B18] text-white"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="px-5 pb-20 pt-28 sm:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Back Button */}
          <Link
            href="/features"
            className={`mb-7 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              dark
                ? "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600"
            }`}
          >
            <ArrowLeft size={17} />
            Back to Features
          </Link>

          {/* Page Header */}
          <div className="mb-9">
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-blue-500">
              PERSONAL PERFORMANCE
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Self Paper Marks
            </h1>

            <p className={`mt-3 max-w-2xl text-sm leading-6 ${mutedClass}`}>
              Record your own paper marks and identify your strengths and
              weaknesses.
            </p>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Total Papers",
                value: filteredMarks.length,
                icon: FileText,
              },
              {
                label: "Average Marks",
                value: `${averagePercentage.toFixed(1)}%`,
                icon: ChartNoAxesCombined,
              },
              {
                label: "Highest Marks",
                value: `${highestMark.toFixed(1)}%`,
                icon: TrendingUp,
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className={`rounded-2xl border p-5 ${cardClass}`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className={`text-sm ${mutedClass}`}>
                      {stat.label}
                    </p>
                    <Icon className="text-blue-500" size={20} />
                  </div>

                  <p className="text-3xl font-bold">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Subject Filter */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold">
              My Paper Performance
            </h2>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className={`rounded-xl border px-4 py-3 text-sm outline-none ${
                dark
                  ? "border-white/10 bg-[#101A2D] text-white"
                  : "border-slate-200 bg-white text-slate-800"
              }`}
            >
              <option value="all">All Subjects</option>

              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tabs */}
          <div
            className={`mb-7 flex gap-2 overflow-x-auto rounded-2xl border p-2 ${cardClass}`}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : dark
                        ? "text-slate-400 hover:bg-white/5 hover:text-white"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          {loading ? (
            <div
              className={`rounded-2xl border p-12 text-center ${cardClass}`}
            >
              <p className={mutedClass}>
                Loading paper results...
              </p>
            </div>
          ) : (
            <>
              {/* Subject Average Comparison */}
              {activeTab === "comparison" && (
                <section className={`rounded-2xl border p-6 sm:p-8 ${cardClass}`}>
                  <SubjectAverageChart
                    subjects={subjects}
                    marks={filteredMarks}
                    dark={dark}
                  />
                </section>
              )}

              {/* My Marks Curve */}
              {activeTab === "curve" && (
                <section className={`rounded-2xl border p-6 sm:p-8 ${cardClass}`}>
                  <MarksCurveChart
                    marks={filteredMarks}
                    dark={dark}
                  />
                </section>
              )}

              {/* My Marks vs Average */}
              {activeTab === "average" && (
                <section className={`rounded-2xl border p-6 sm:p-8 ${cardClass}`}>
                  <MarksVsAverageChart
                    marks={filteredMarks}
                    dark={dark}
                  />
                </section>
              )}

              {/* Add / Edit Paper Marks */}
              {activeTab === "add" && (
                <section className={`rounded-2xl border p-6 sm:p-8 ${cardClass}`}>
                  <div className="mb-7 flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">
                        {editingId
                          ? "Edit Paper Marks"
                          : "Add Paper Marks"}
                      </h2>

                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        Record your personal paper performance.
                      </p>
                    </div>

                    {editingId && (
                      <button
                        onClick={resetForm}
                        className={`rounded-lg p-2 ${mutedClass}`}
                        aria-label="Cancel editing"
                      >
                        <X size={20} />
                      </button>
                    )}
                  </div>

                  {subjects.length === 0 ? (
                    <div className="space-y-4">
                      <EmptyState
                        dark={dark}
                        message="You need to create a subject before adding paper marks."
                      />

                      <Link
                        href="/subjects"
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                      >
                        <BookOpen size={17} />
                        Create Subject
                      </Link>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSave}
                      className="grid gap-5 sm:grid-cols-2"
                    >
                      <FormField label="Paper Name" dark={dark}>
                        <input
                          required
                          value={paperName}
                          onChange={(e) => setPaperName(e.target.value)}
                          placeholder="e.g. Mathematics Paper 01"
                          className={fieldClass(dark)}
                        />
                      </FormField>

                      <FormField label="Subject" dark={dark}>
                        <select
                          required
                          value={subjectId}
                          onChange={(e) => setSubjectId(e.target.value)}
                          className={fieldClass(dark)}
                        >
                          <option value="">Select Subject</option>

                          {subjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                              {subject.name}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Marks Obtained" dark={dark}>
                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={obtained}
                          onChange={(e) => setObtained(e.target.value)}
                          placeholder="e.g. 75"
                          className={fieldClass(dark)}
                        />
                      </FormField>

                      <FormField label="Total Marks" dark={dark}>
                        <input
                          required
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={total}
                          onChange={(e) => setTotal(e.target.value)}
                          className={fieldClass(dark)}
                        />
                      </FormField>

                      <FormField
                        label="Paper Average (Optional)"
                        dark={dark}
                      >
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={average}
                          onChange={(e) => setAverage(e.target.value)}
                          placeholder="e.g. 55"
                          className={fieldClass(dark)}
                        />
                      </FormField>

                      <FormField label="Paper Date" dark={dark}>
                        <input
                          required
                          type="date"
                          value={paperDate}
                          onChange={(e) => setPaperDate(e.target.value)}
                          className={fieldClass(dark)}
                        />
                      </FormField>

                      {error && (
                        <p className="text-sm text-red-500 sm:col-span-2">
                          {error}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 sm:col-span-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                        >
                          {saving
                            ? "Saving..."
                            : editingId
                              ? "Update Paper Marks"
                              : "Save Paper Marks"}
                        </button>

                        {editingId && (
                          <button
                            type="button"
                            onClick={resetForm}
                            className={`rounded-xl border px-6 py-3 text-sm font-semibold ${
                              dark
                                ? "border-white/10 text-slate-300"
                                : "border-slate-200 text-slate-600"
                            }`}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* My Paper Results */}
              {activeTab === "results" && (
                <section className={`rounded-2xl border p-6 sm:p-8 ${cardClass}`}>
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">
                        My Paper Results
                      </h2>

                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        View and manage your recorded paper marks.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        resetForm();
                        setActiveTab("add");
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
                    >
                      <Plus size={17} />
                      Add Result
                    </button>
                  </div>

                  {filteredMarks.length === 0 ? (
                    <EmptyState
                      dark={dark}
                      message="You haven't added any paper results yet."
                    />
                  ) : (
                    <div className="space-y-3">
                      {filteredMarks.map((item) => {
                        const percentage =
                          (item.marks_obtained / item.total_marks) * 100;

                        return (
                          <div
                            key={item.id}
                            className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                              dark
                                ? "border-white/10"
                                : "border-slate-100"
                            }`}
                          >
                            <div className="min-w-0">
                              <h3 className="font-semibold">
                                {item.paper_name}
                              </h3>

                              <p className={`mt-1 text-xs ${mutedClass}`}>
                                {subjectName(item.subject_id)} ·{" "}
                                {new Date(
                                  item.paper_date
                                ).toLocaleDateString()}
                              </p>

                              <p className="mt-2 text-sm">
                                {item.marks_obtained}/{item.total_marks} marks

                                <span className="ml-2 font-bold text-blue-500">
                                  {percentage.toFixed(1)}%
                                </span>
                              </p>
                            </div>

                            <div className="flex shrink-0 gap-2">
                              <button
                                onClick={() => handleEdit(item)}
                                className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                                  dark
                                    ? "border-white/10 text-slate-300 hover:bg-white/5"
                                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => handleDelete(item.id)}
                                className="rounded-lg border border-red-500/20 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-500/10"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <Footer dark={dark} />
    </div>
  );
}

/* Empty State */

function EmptyState({
  dark,
  message,
}: {
  dark: boolean;
  message: string;
}) {
  return (
    <div
      className={`rounded-xl border border-dashed p-10 text-center ${
        dark
          ? "border-white/10 text-slate-400"
          : "border-slate-200 text-slate-500"
      }`}
    >
      <FileText className="mx-auto mb-3 opacity-50" size={30} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

/* Form Field */

function FormField({
  label,
  dark,
  children,
}: {
  label: string;
  dark: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span
        className={`text-sm font-semibold ${
          dark ? "text-slate-300" : "text-slate-700"
        }`}
      >
        {label}
      </span>

      {children}
    </label>
  );
}

/* Input Styling */

function fieldClass(dark: boolean) {
  return `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 ${
    dark
      ? "border-white/10 bg-[#0B1425] text-white placeholder:text-slate-600"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
  }`;
}

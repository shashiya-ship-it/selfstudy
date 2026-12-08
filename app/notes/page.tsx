
"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  BookOpen,
  FileText,
  CalendarDays,
  StickyNote,
  Upload,
  Image as ImageIcon,
  File,
  FileDown,
  ExternalLink,
  Paperclip,
  Download,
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

type Attachment = {
  name: string;
  path: string;
  type: string;
  size: number;
};

type Note = {
  id: string;
  title: string;
  content: string;
  subject_id: string | null;
  attachments: Attachment[];
  created_at: string;
  updated_at: string;
  subjects: {
    name: string;
    color: string;
  } | null;
};

const BUCKET = "note-attachments";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export default function NotesPage() {
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();

  const [supabase] = useState(() => createClient());

  const [userId, setUserId] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [message, setMessage] = useState("");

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

      const [notesResult, subjectsResult] = await Promise.all([
        supabase
          .from("notes")
          .select(`
            id,
            title,
            content,
            subject_id,
            attachments,
            created_at,
            updated_at,
            subjects (
              name,
              color
            )
          `)
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false }),

        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", user.id)
          .order("name"),
      ]);

      if (!active) return;

      if (notesResult.error) {
        setMessage(notesResult.error.message);
      } else {
        setNotes((notesResult.data || []) as unknown as Note[]);
      }

      if (subjectsResult.error) {
        setMessage(subjectsResult.error.message);
      } else {
        setSubjects(subjectsResult.data || []);
      }

      setLoading(false);
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function loadNotes(id: string) {
    const { data, error } = await supabase
      .from("notes")
      .select(`
        id,
        title,
        content,
        subject_id,
        attachments,
        created_at,
        updated_at,
        subjects (
          name,
          color
        )
      `)
      .eq("user_id", id)
      .order("updated_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setNotes((data || []) as unknown as Note[]);
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setSubjectId("");
    setAttachments([]);
    setEditingId(null);
    setShowForm(false);
  }

  function openNewForm() {
    resetForm();
    setMessage("");
    setShowForm(true);
  }

  function editNote(note: Note) {
    setTitle(note.title);
    setContent(note.content || "");
    setSubjectId(note.subject_id || "");
    setAttachments(note.attachments || []);
    setEditingId(note.id);
    setShowForm(true);
    setMessage("");
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);

    if (!files.length || !userId) return;

    setUploading(true);
    setMessage("");

    const uploaded: Attachment[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Unsupported file type.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File exceeds 10 MB.`);
        continue;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userId}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) {
        errors.push(`${file.name}: ${error.message}`);
        continue;
      }

      uploaded.push({
        name: file.name,
        path: filePath,
        type: file.type,
        size: file.size,
      });
    }

    setAttachments((current) => [...current, ...uploaded]);

    if (errors.length) {
      setMessage(errors.join(" "));
    } else if (uploaded.length) {
      setMessage(`${uploaded.length} file(s) uploaded successfully.`);
    }

    setUploading(false);
    e.target.value = "";
  }

  async function removeAttachment(index: number) {
    const attachment = attachments[index];

    if (!attachment) return;

    const { error } = await supabase.storage
      .from(BUCKET)
      .remove([attachment.path]);

    if (error) {
      setMessage(error.message);
      return;
    }

    setAttachments((current) =>
      current.filter((_, i) => i !== index)
    );

    setMessage("Attachment removed successfully.");
  }

  async function openAttachment(attachment: Attachment) {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(attachment.path, 60 * 10);

    if (error || !data?.signedUrl) {
      setMessage(error?.message || "Unable to open file.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !userId) return;

    setSaving(true);
    setMessage("");

    const payload = {
      title: title.trim(),
      content,
      subject_id: subjectId || null,
      attachments,
      updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase
        .from("notes")
        .update(payload)
        .eq("id", editingId)
        .eq("user_id", userId);

      if (error) {
        setMessage(error.message);
      } else {
        await loadNotes(userId);
        resetForm();
        setMessage("Note updated successfully.");
      }
    } else {
      const { error } = await supabase
        .from("notes")
        .insert({
          ...payload,
          user_id: userId,
        });

      if (error) {
        setMessage(error.message);
      } else {
        await loadNotes(userId);
        resetForm();
        setMessage("Note created successfully.");
      }
    }

    setSaving(false);
  }

  async function deleteNote(note: Note) {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", note.id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (note.attachments?.length) {
      await supabase.storage
        .from(BUCKET)
        .remove(note.attachments.map((file) => file.path));
    }

    setNotes((current) =>
      current.filter((item) => item.id !== note.id)
    );

    setMessage("Note deleted successfully.");
  }

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      (note.content || "").toLowerCase().includes(search.toLowerCase());

    const matchesSubject =
      filterSubject === "all" || note.subject_id === filterSubject;

    return matchesSearch && matchesSubject;
  });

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

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatSize(size: number) {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function isImage(attachment: Attachment) {
    return attachment.type.startsWith("image/");
  }

  function isPdf(attachment: Attachment) {
    return attachment.type === "application/pdf";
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
                My Notes
              </h1>

              <p className={`mt-2 text-sm ${mutedClass}`}>
                Save your knowledge, organize ideas, and keep everything in one place.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <Plus size={19} />
              Create Note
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

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${mutedClass}`}>Total Notes</p>
                <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                  {notes.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <StickyNote size={23} />
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${mutedClass}`}>Subjects</p>
                <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                  {subjects.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                <BookOpen size={23} />
              </div>
            </div>
          </div>
        </div>

        {showForm && (
          <section className={`mb-8 rounded-2xl border p-6 ${cardClass}`}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className={`text-xl font-bold ${headingClass}`}>
                  {editingId ? "Edit Note" : "Create New Note"}
                </h2>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  Write down your ideas and attach your study materials.
                </p>
              </div>

              <button
                onClick={resetForm}
                aria-label="Close form"
                className={`rounded-lg p-2 ${mutedClass} hover:bg-white/10`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                  Note Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter note title..."
                  maxLength={150}
                  required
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
                  Note Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your notes here..."
                  rows={8}
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className={`mb-3 block text-sm font-semibold ${headingClass}`}>
                  Attachments
                </label>

                <label className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition hover:border-blue-500 ${
                  dark
                    ? "border-white/15 bg-[#050B18] hover:bg-blue-500/5"
                    : "border-slate-300 bg-slate-50 hover:bg-blue-50"
                }`}>
                  {uploading ? (
                    <Loader2 size={30} className="animate-spin text-blue-500" />
                  ) : (
                    <Upload size={30} className="text-blue-500" />
                  )}

                  <span className={`mt-3 text-sm font-bold ${headingClass}`}>
                    {uploading ? "Uploading files..." : "Click to upload files"}
                  </span>

                  <span className={`mt-1 text-xs ${mutedClass}`}>
                    Photos, PDF, Word and Excel documents • Maximum 10 MB per file
                  </span>

                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>

                {attachments.length > 0 && (
                  <div className="mt-4 space-y-3">
                    <p className={`text-sm font-bold ${headingClass}`}>
                      Attached Files ({attachments.length})
                    </p>

                    {attachments.map((attachment, index) => (
                      <div
                        key={`${attachment.path}-${index}`}
                        className={`flex items-center gap-3 rounded-xl border p-3 ${
                          dark ? "border-white/10 bg-[#050B18]" : "border-slate-200 bg-white"
                        }`}
                      >
                        {isImage(attachment) ? (
                          <ImageIcon className="shrink-0 text-cyan-500" size={22} />
                        ) : (
                          <FileText className="shrink-0 text-blue-500" size={22} />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-sm font-semibold ${headingClass}`}>
                            {attachment.name}
                          </p>
                          <p className={`text-xs ${mutedClass}`}>
                            {formatSize(attachment.size)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openAttachment(attachment)}
                          className="rounded-lg p-2 text-blue-500 hover:bg-blue-500/10"
                          title="Preview file"
                        >
                          <ExternalLink size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                          title="Remove file"
                        >
                          <X size={17} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving || uploading || !title.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Save Note"}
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

        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${mutedClass}`}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your notes..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className={`${inputClass} sm:w-64`}
          >
            <option value="all">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 size={30} className="animate-spin text-blue-500" />
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className={`rounded-3xl border px-6 py-16 text-center ${cardClass}`}>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-500">
              <FileText size={30} />
            </div>

            <h3 className={`mt-5 text-xl font-bold ${headingClass}`}>
              {notes.length === 0 ? "No Notes Yet" : "No Matching Notes"}
            </h3>

            <p className={`mx-auto mt-2 max-w-sm text-sm ${mutedClass}`}>
              {notes.length === 0
                ? "Create your first note to keep your study knowledge organized."
                : "Try another search term or select a different subject."}
            </p>

            {notes.length === 0 && (
              <button
                onClick={openNewForm}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
              >
                <Plus size={18} />
                Create Your First Note
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredNotes.map((note) => (
              <article
                key={note.id}
                className={`group flex min-h-64 flex-col rounded-2xl border p-5 transition hover:-translate-y-1 hover:border-blue-500/40 ${cardClass}`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <FileText size={21} />
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => editNote(note)}
                      aria-label="Edit note"
                      className={`rounded-lg p-2 ${mutedClass} transition hover:bg-blue-500/10 hover:text-blue-500`}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteNote(note)}
                      aria-label="Delete note"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 className={`text-lg font-bold ${headingClass}`}>
                  {note.title}
                </h3>

                <p className={`mt-3 flex-1 whitespace-pre-wrap break-words text-sm leading-6 ${mutedClass}`}>
                  {(note.content || "").trim()
                    ? note.content
                    : "No content added yet."}
                </p>

                {note.attachments?.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className={`flex items-center gap-1.5 text-xs font-bold ${headingClass}`}>
                      <Paperclip size={13} />
                      Attachments ({note.attachments.length})
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {note.attachments.map((attachment, index) => (
                        <button
                          key={`${attachment.path}-${index}`}
                          type="button"
                          onClick={() => openAttachment(attachment)}
                          className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 text-left transition hover:border-blue-500 ${
                            dark ? "border-white/10 bg-[#050B18]" : "border-slate-200 bg-slate-50"
                          }`}
                        >
                          {isImage(attachment) ? (
                            <ImageIcon size={16} className="shrink-0 text-cyan-500" />
                          ) : (
                            <FileDown size={16} className="shrink-0 text-blue-500" />
                          )}
                          <span className={`truncate text-xs ${mutedClass}`}>
                            {attachment.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                  dark ? "border-white/10" : "border-slate-100"
                }`}>
                  {note.subjects ? (
                    <span className="flex items-center gap-2 text-xs font-semibold">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: note.subjects.color }}
                      />
                      <span className={mutedClass}>{note.subjects.name}</span>
                    </span>
                  ) : (
                    <span className={`text-xs ${mutedClass}`}>General Note</span>
                  )}

                  <span className={`flex items-center gap-1 text-xs ${mutedClass}`}>
                    <CalendarDays size={13} />
                    {formatDate(note.updated_at || note.created_at)}
                  </span>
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

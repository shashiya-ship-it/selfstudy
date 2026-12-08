
"use client";

import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  NotebookPen,
  Timer,
  Target,
  ChartNoAxesCombined,
  FileText,
  ArrowUpRight,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTheme } from "@/hooks/useTheme";

import FeaturesGrid from "@/components/features/FeaturesGrid";

export default function FeaturesPage() {
  const { dark, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return <div className="min-h-screen bg-[#050B18]" />;
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark ? "bg-[#050B18] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      <Navbar dark={dark} onThemeToggle={toggleTheme} />

      <main className="pt-24">
        <section className="px-5 pb-24 pt-8 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Study Management Tools
                </h1>

                <p
                  className={`mt-2 text-sm ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Choose a tool and manage your personal learning journey.
                </p>
              </div>

              <Link
                href="/#dashboard"
                className={`inline-flex w-fit items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
                  dark
                    ? "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                Go to Dashboard
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <FeaturesGrid dark={dark} />
          </div>
        </section>
      </main>

      <Footer dark={dark} />
    </div>
  );
}

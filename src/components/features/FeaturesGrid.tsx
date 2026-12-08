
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
  Brain,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    title: "My Subjects",
    description: "Create and manage your subjects in one organized space.",
    icon: BookOpen,
    href: "/subjects",
    color: "blue",
  },
  {
    title: "Study Planner",
    description: "Plan your study sessions and build a consistent routine.",
    icon: CalendarDays,
    href: "/planner",
    color: "cyan",
  },
  {
    title: "My Tasks",
    description: "Organize your study tasks and keep track of what needs to be done.",
    icon: CheckSquare,
    href: "/tasks",
    color: "violet",
  },
  {
    title: "My Notes",
    description: "Create, organize, and access your personal study notes.",
    icon: NotebookPen,
    href: "/notes",
    color: "amber",
  },
  {
    title: "Focus Timer",
    description: "Stay focused with Pomodoro sessions and custom study timers.",
    icon: Timer,
    href: "/timer",
    color: "rose",
  },
  {
    title: "My Goals",
    description: "Set personal study targets and monitor your goal progress.",
    icon: Target,
    href: "/goals",
    color: "emerald",
  },
  {
    title: "Study Progress",
    description: "Track your study hours, activity, and learning progress.",
    icon: ChartNoAxesCombined,
    href: "/progress",
    color: "indigo",
  },
  {
    title: "Self Paper Marks",
    description: "Record your own paper marks and identify your strengths and weaknesses.",
    icon: FileText,
    href: "/paper-marks",
    color: "orange",
  },
  {
    title: "Forgetting Curve",
    description: "Track memory retention for each topic and plan effective revisions.",
    icon: Brain,
    href: "/forgetting-curve",
    color: "violet",
  },
];

const colors: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

type FeaturesGridProps = {
  dark: boolean;
};

export default function FeaturesGrid({ dark }: FeaturesGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {features.map((feature) => {
        const Icon = feature.icon;

        return (
          <Link
            key={feature.title}
            href={feature.href}
            className={`group relative flex min-h-[245px] flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
              dark
                ? "border-white/[0.08] bg-[#0B1426] hover:border-blue-400/30 hover:bg-[#101D33] hover:shadow-xl hover:shadow-blue-950/20"
                : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
            }`}
          >
            <div className="mb-6 flex items-center justify-between">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${colors[feature.color]}`}
              >
                <Icon size={26} strokeWidth={1.8} />
              </div>

              <ArrowUpRight
                size={20}
                className={`transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 ${
                  dark
                    ? "text-slate-600 group-hover:text-blue-400"
                    : "text-slate-400 group-hover:text-blue-600"
                }`}
              />
            </div>

            <h3 className="text-lg font-bold">{feature.title}</h3>

            <p
              className={`mt-3 flex-1 text-sm leading-7 ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {feature.description}
            </p>

            <div
              className={`mt-6 flex items-center gap-2 text-sm font-semibold ${
                dark
                  ? "text-blue-400 group-hover:text-cyan-300"
                  : "text-blue-600 group-hover:text-cyan-600"
              }`}
            >
              Open Feature
              <ArrowUpRight size={15} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

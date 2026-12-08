
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  FileText,
  Timer,
  Target,
  TrendingUp,
  ArrowUpRight,
  Brain,
} from "lucide-react";

const shortcuts = [
  {
    title: "My Subjects",
    description: "Manage your subjects",
    icon: BookOpen,
    href: "/subjects",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Study Planner",
    description: "Plan your study sessions",
    icon: CalendarDays,
    href: "/planner",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    title: "My Tasks",
    description: "Organize your tasks",
    icon: CheckSquare,
    href: "/tasks",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    title: "My Notes",
    description: "Keep your study notes",
    icon: FileText,
    href: "/notes",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    title: "Focus Timer",
    description: "Stay focused while studying",
    icon: Timer,
    href: "/timer",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    title: "My Goals",
    description: "Track your learning goals",
    icon: Target,
    href: "/goals",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
  {
    title: "Study Progress",
    description: "Monitor your learning progress",
    icon: TrendingUp,
    href: "/progress",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    title: "Forgetting Curve",
    description: "Track memory and plan revisions",
    icon: Brain,
    href: "/forgetting-curve",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
];

export default function QuickAccess() {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0B1628] p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">
          Get Started
        </p>

        <h2 className="mt-2 text-lg font-bold text-white">
          Quick Access
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Jump into your learning tools
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              href={item.href}
              className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-blue-500/[0.04]"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-200 transition group-hover:text-white">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                className="shrink-0 text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-400"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

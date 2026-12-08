
import {
  Clock3,
  CheckCircle2,
  BookOpen,
  Flame,
} from "lucide-react";

type StatCardsProps = {
  studyHours: number;
  completedTasks: number;
  subjects: number;
  streak: number;
  loading?: boolean;
  dark: boolean;
};

export default function StatCards({
  studyHours,
  completedTasks,
  subjects,
  streak,
  loading = false,
  dark,
}: StatCardsProps) {
  const stats = [
    {
      title: "Study Hours",
      value: `${studyHours}h`,
      detail: "Total focused time",
      icon: Clock3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Completed Tasks",
      value: String(completedTasks),
      detail: "Tasks completed",
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "My Subjects",
      value: String(subjects),
      detail: "Subjects organized",
      icon: BookOpen,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      title: "Current Streak",
      value: `${streak} days`,
      detail: "Keep building habits",
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className={`rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-500/30 ${
              dark
                ? "border-white/[0.08] bg-[#0B1628]"
                : "border-slate-200 bg-white shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
              >
                <Icon size={22} />
              </div>

              <span
                className={dark ? "text-slate-600" : "text-slate-300"}
              >
                ↗
              </span>
            </div>

            <p
              className={`mt-5 text-3xl font-black ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              {loading ? "..." : stat.value}
            </p>

            <h3
              className={`mt-1 text-sm font-bold ${
                dark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              {stat.title}
            </h3>

            <p
              className={`mt-1 text-xs ${
                dark ? "text-slate-500" : "text-slate-500"
              }`}
            >
              {stat.detail}
            </p>
          </div>
        );
      })}
    </section>
  );
}

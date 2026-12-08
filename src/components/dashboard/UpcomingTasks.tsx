
import Link from "next/link";
import { CalendarDays, CheckCircle2, ArrowRight } from "lucide-react";

export type UpcomingTask = {
  id: string;
  title: string;
  dueDate: string;
};

type UpcomingTasksProps = {
  tasks: UpcomingTask[];
  loading?: boolean;
};

export default function UpcomingTasks({
  tasks,
  loading = false,
}: UpcomingTasksProps) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0B1628] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">
            Stay Organized
          </p>
          <h2 className="mt-2 text-lg font-bold text-white">
            Upcoming Tasks
          </h2>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
          <CalendarDays size={20} />
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">
          Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500">
            <CheckCircle2 size={22} />
          </div>

          <p className="text-sm font-semibold text-slate-300">
            All caught up!
          </p>

          <p className="mt-1 max-w-[240px] text-xs leading-5 text-slate-500">
            You have no upcoming tasks. Add a task to stay organized.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                  <CalendarDays size={17} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-200">
                    {task.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Due: {task.dueDate}
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-400">
                Pending
              </span>
            </div>
          ))}
        </div>
      )}

      <Link
        href="/tasks"
        className="mt-5 flex items-center justify-center gap-2 border-t border-white/[0.08] pt-4 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
      >
        View All Tasks
        <ArrowRight size={16} />
      </Link>
    </section>
  );
}


import { Clock3, BookOpen } from "lucide-react";

export type ActivityItem = {
  id: string;
  subject: string;
  duration: number;
  date: string;
};

type RecentActivityProps = {
  activities: ActivityItem[];
  loading?: boolean;
  dark: boolean;
};

export default function RecentActivity({
  activities,
  loading = false,
  dark,
}: RecentActivityProps) {
  return (
    <section
      className={`rounded-2xl border p-5 transition-colors duration-300 sm:p-6 ${
        dark
          ? "border-white/[0.08] bg-[#0B1628]"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
            Your Learning
          </p>

          <h2
            className={`mt-2 text-lg font-bold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Recent Activity
          </h2>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
          <Clock3 size={20} />
        </div>
      </div>

      {loading ? (
        <div
          className={`py-10 text-center text-sm ${
            dark ? "text-slate-500" : "text-slate-500"
          }`}
        >
          Loading activities...
        </div>
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${
              dark
                ? "bg-white/[0.04] text-slate-500"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            <BookOpen size={22} />
          </div>

          <p
            className={`text-sm font-semibold ${
              dark ? "text-slate-300" : "text-slate-700"
            }`}
          >
            No study activity yet
          </p>

          <p
            className={`mt-1 max-w-[240px] text-xs leading-5 ${
              dark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Your recent study sessions will appear here when you start learning.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                dark
                  ? "border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04]"
                  : "border-slate-100 bg-slate-50 hover:bg-slate-100"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                  <BookOpen size={18} />
                </div>

                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-semibold ${
                      dark ? "text-slate-200" : "text-slate-800"
                    }`}
                  >
                    {activity.subject}
                  </p>

                  <p
                    className={`mt-1 text-xs ${
                      dark ? "text-slate-500" : "text-slate-500"
                    }`}
                  >
                    {activity.date}
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-500">
                {activity.duration} min
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

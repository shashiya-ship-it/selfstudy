
"use client";

import StatCards from "./StatCards";
import WeeklyActivity from "./WeeklyActivity";
import RecentActivity, { type ActivityItem } from "./RecentActivity";

type WeeklyData = {
  day: string;
  value: number;
};

type DashboardContentProps = {
  userName: string;
  studyHours: number;
  completedTasks: number;
  subjects: number;
  streak: number;
  weeklyData: WeeklyData[];
  weeklyMinutes: number;
  recentActivities: ActivityItem[];
  upcomingTasks: any[];
  loading?: boolean;
  dark: boolean;
};

export default function DashboardContent({
  studyHours,
  completedTasks,
  subjects,
  streak,
  weeklyData,
  weeklyMinutes,
  recentActivities,
  loading = false,
  dark,
}: DashboardContentProps) {
  return (
    <main
      className={`min-h-screen px-4 pb-16 pt-8 transition-colors duration-300 sm:px-6 lg:px-8 ${
        dark ? "bg-[#050B18]" : "bg-slate-50"
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            YOUR LEARNING SPACE
          </p>

          <h1
            className={`mt-2 text-3xl font-black sm:text-4xl ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Dashboard
          </h1>

          <p
            className={`mt-2 text-sm ${
              dark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Manage and monitor your personal learning journey.
          </p>
        </div>

        <section className="space-y-6">
          <StatCards
            studyHours={studyHours}
            completedTasks={completedTasks}
            subjects={subjects}
            streak={streak}
            loading={loading}
            dark={dark}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <WeeklyActivity
              data={weeklyData}
              weeklyMinutes={weeklyMinutes}
              loading={loading}
              dark={dark}
            />

            <RecentActivity
              activities={recentActivities}
              loading={loading}
              dark={dark}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

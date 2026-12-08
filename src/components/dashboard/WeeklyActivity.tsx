
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type WeeklyData = {
  day: string;
  value: number;
};

type WeeklyActivityProps = {
  data: WeeklyData[];
  weeklyMinutes: number;
  loading?: boolean;
  dark: boolean;
};

export default function WeeklyActivity({
  data,
  weeklyMinutes,
  loading = false,
  dark,
}: WeeklyActivityProps) {
  const weeklyHours = (weeklyMinutes / 60).toFixed(1);

  const textColor = dark ? "#94A3B8" : "#64748B";
  const gridColor = dark ? "#263449" : "#E2E8F0";

  return (
    <section
      className={`rounded-2xl border p-5 transition-colors duration-300 sm:p-6 ${
        dark
          ? "border-white/[0.08] bg-[#0B1628]"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-500">
            Your Activity
          </p>

          <h2
            className={`mt-2 text-lg font-bold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Weekly Study Activity
          </h2>

          <p
            className={`mt-1 text-sm ${
              dark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Track your learning consistency
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
            dark
              ? "border-white/10 bg-white/[0.04] text-slate-400"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          This Week
        </span>
      </div>

      <div className="h-[250px] w-full">
        {loading ? (
          <div
            className={`flex h-full items-center justify-center text-sm ${
              dark ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Loading activity...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                stroke={gridColor}
                strokeDasharray="4 4"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: textColor, fontSize: 12 }}
                dy={10}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: textColor, fontSize: 11 }}
                allowDecimals={false}
              />

              <Tooltip
                cursor={{
                  fill: dark
                    ? "rgba(59,130,246,0.06)"
                    : "rgba(59,130,246,0.08)",
                }}
                contentStyle={{
                  backgroundColor: dark ? "#111C30" : "#FFFFFF",
                  border: dark
                    ? "1px solid rgba(255,255,255,0.1)"
                    : "1px solid #E2E8F0",
                  borderRadius: "12px",
                  color: dark ? "#FFFFFF" : "#0F172A",
                }}
                labelStyle={{
                  color: dark ? "#FFFFFF" : "#0F172A",
                }}
                itemStyle={{
                  color: dark ? "#93C5FD" : "#2563EB",
                }}
                formatter={(value) => [`${value} min`, "Study Time"]}
              />

              <Bar
                dataKey="value"
                fill="#3B82F6"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div
        className={`mt-5 flex items-center justify-between border-t pt-4 ${
          dark ? "border-white/[0.08]" : "border-slate-200"
        }`}
      >
        <span
          className={`text-sm ${
            dark ? "text-slate-400" : "text-slate-600"
          }`}
        >
          Total study time this week
        </span>

        <span
          className={`text-lg font-bold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          {loading ? "..." : `${weeklyHours} hours`}
        </span>
      </div>
    </section>
  );
}


"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

type Subject = {
  id: string;
  name: string;
};

type PaperMark = {
  subject_id: string | null;
  marks_obtained: number;
  total_marks: number;
};

type Props = {
  subjects: Subject[];
  marks: PaperMark[];
  dark: boolean;
};

export default function SubjectAverageChart({
  subjects,
  marks,
  dark,
}: Props) {
  const chartData = subjects.map((subject) => {
    const subjectMarks = marks.filter(
      (item) => item.subject_id === subject.id
    );

    const average = subjectMarks.length
      ? subjectMarks.reduce(
          (sum, item) =>
            sum + (item.marks_obtained / item.total_marks) * 100,
          0
        ) / subjectMarks.length
      : 0;

    return {
      subject: subject.name,
      average: Number(average.toFixed(1)),
      papers: subjectMarks.length,
    };
  });

  const axisColor = dark ? "#94a3b8" : "#64748b";
  const gridColor = dark ? "#263449" : "#e2e8f0";

  return (
    <div>
      <h2 className="mb-2 text-xl font-bold">
        Subject Average Comparison
      </h2>

      <p className={`mb-8 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
        Compare your average marks across all subjects.
      </p>

      {marks.length === 0 ? (
        <div className={`flex h-72 items-center justify-center rounded-xl border border-dashed ${
          dark ? "border-white/10 text-slate-400" : "border-slate-200 text-slate-500"
        }`}>
          No paper results available yet.
        </div>
      ) : (
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 15, left: 0, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />

              <XAxis
                dataKey="subject"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                formatter={(value) => [`${value}%`, "Average Marks"]}
                contentStyle={{
                  backgroundColor: dark ? "#101A2D" : "#ffffff",
                  border: `1px solid ${gridColor}`,
                  borderRadius: "12px",
                  color: dark ? "#ffffff" : "#0f172a",
                }}
                cursor={{
                  fill: dark ? "#ffffff" : "#000000",
                  fillOpacity: 0.05,
                }}
              />

              <Bar
                dataKey="average"
                name="Average Marks"
                fill="#3b82f6"
                radius={[8, 8, 0, 0]}
                maxBarSize={65}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

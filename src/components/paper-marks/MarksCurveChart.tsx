
"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

type PaperMark = {
  id: string;
  paper_name: string;
  marks_obtained: number;
  total_marks: number;
  paper_date: string;
};

type Props = {
  marks: PaperMark[];
  dark: boolean;
};

export default function MarksCurveChart({ marks, dark }: Props) {
  const chartData = [...marks]
    .sort(
      (a, b) =>
        new Date(a.paper_date).getTime() -
        new Date(b.paper_date).getTime()
    )
    .map((item, index) => ({
      paper: item.paper_name,
      date: item.paper_date,
      marks: Number(
        ((item.marks_obtained / item.total_marks) * 100).toFixed(1)
      ),
      number: index + 1,
    }));

  const axisColor = dark ? "#94a3b8" : "#64748b";
  const gridColor = dark ? "#263449" : "#e2e8f0";

  return (
    <div>
      <h2 className="mb-2 text-xl font-bold">My Marks Curve</h2>

      <p className={`mb-8 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
        Track your marks improvement from paper to paper.
      </p>

      {chartData.length === 0 ? (
        <div className={`flex h-72 items-center justify-center rounded-xl border border-dashed ${
          dark ? "border-white/10 text-slate-400" : "border-slate-200 text-slate-500"
        }`}>
          No paper results available yet.
        </div>
      ) : (
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={gridColor}
                vertical={false}
              />

              <XAxis
                dataKey="paper"
                tick={{ fill: axisColor, fontSize: 11 }}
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
                formatter={(value) => [`${value}%`, "My Marks"]}
                labelFormatter={(label) => `Paper: ${label}`}
                contentStyle={{
                  backgroundColor: dark ? "#101A2D" : "#ffffff",
                  border: `1px solid ${gridColor}`,
                  borderRadius: "12px",
                  color: dark ? "#ffffff" : "#0f172a",
                }}
              />

              <Line
                type="monotone"
                dataKey="marks"
                name="My Marks"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#3b82f6",
                  stroke: dark ? "#050B18" : "#ffffff",
                  strokeWidth: 2,
                }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

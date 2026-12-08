
"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

type PaperMark = {
  id: string;
  paper_name: string;
  marks_obtained: number;
  total_marks: number;
  average_marks: number | null;
  paper_date: string;
};

type Props = {
  marks: PaperMark[];
  dark: boolean;
};

export default function MarksVsAverageChart({
  marks,
  dark,
}: Props) {
  const textColor = dark ? "#94A3B8" : "#64748B";
  const gridColor = dark ? "#263449" : "#E2E8F0";

  if (marks.length === 0) {
    return (
      <div>
        <h2 className="mb-2 text-xl font-bold">
          My Marks vs Average
        </h2>

        <p className={`mb-8 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
          Compare your paper marks with your overall average.
        </p>

        <div className={`rounded-xl border border-dashed p-10 text-center ${
          dark
            ? "border-white/10 text-slate-400"
            : "border-slate-200 text-slate-500"
        }`}>
          Add paper marks to view your performance chart.
        </div>
      </div>
    );
  }

  const sortedMarks = [...marks].sort(
    (a, b) =>
      new Date(a.paper_date).getTime() -
      new Date(b.paper_date).getTime()
  );

  const totalPercentage = sortedMarks.reduce(
    (sum, item) =>
      sum + (Number(item.marks_obtained) / Number(item.total_marks)) * 100,
    0
  );

  const overallAverage = totalPercentage / sortedMarks.length;

  const chartData = sortedMarks.map((item) => ({
    paper: item.paper_name,
    date: item.paper_date,
    myMarks:
      (Number(item.marks_obtained) / Number(item.total_marks)) * 100,
    average: overallAverage,
  }));

  return (
    <div>
      <div className="mb-8">
        <h2 className="mb-2 text-xl font-bold">
          My Marks vs Average
        </h2>

        <p className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
          Compare your individual paper marks with your overall paper average.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className={`rounded-xl border p-4 ${
          dark ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-slate-50"
        }`}>
          <p className={`mb-2 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
            Overall Average
          </p>

          <p className="text-2xl font-bold text-orange-500">
            {overallAverage.toFixed(1)}%
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${
          dark ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-slate-50"
        }`}>
          <p className={`mb-2 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
            Total Papers
          </p>

          <p className="text-2xl font-bold text-blue-500">
            {sortedMarks.length}
          </p>
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 15,
              right: 20,
              left: 0,
              bottom: 15,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridColor}
              vertical={false}
            />

            <XAxis
              dataKey="paper"
              tick={{ fill: textColor, fontSize: 11 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={65}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fill: textColor, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: dark ? "#101A2D" : "#FFFFFF",
                border: `1px solid ${gridColor}`,
                borderRadius: "12px",
                color: dark ? "#FFFFFF" : "#0F172A",
              }}
              formatter={(value, name) => [
                `${Number(value).toFixed(1)}%`,
                name === "myMarks" ? "My Marks" : "Overall Average",
              ]}
              labelFormatter={(label) => `Paper: ${label}`}
            />

            <Legend
              verticalAlign="top"
              height={40}
              formatter={(value) =>
                value === "myMarks" ? "My Marks" : "Overall Average"
              }
            />

            <Line
              type="monotone"
              dataKey="myMarks"
              name="myMarks"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ r: 5, fill: "#3B82F6" }}
              activeDot={{ r: 7 }}
            />

            <Line
              type="monotone"
              dataKey="average"
              name="average"
              stroke="#F59E0B"
              strokeWidth={3}
              strokeDasharray="6 4"
              dot={false}
              activeDot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}


"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type CurvePoint = {
  day: string;
  retention: number;
};

type Props = {
  data: CurvePoint[];
  dark: boolean;
};

export default function ForgettingCurveChart({ data, dark }: Props) {
  const axisColor = dark ? "#94A3B8" : "#64748B";
  const gridColor = dark ? "#1E293B" : "#E2E8F0";

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
        >
          <CartesianGrid
            stroke={gridColor}
            strokeDasharray="4 4"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 20, 40, 60, 80, 100]}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            contentStyle={{
              background: dark ? "#0B1426" : "#FFFFFF",
              border: `1px solid ${dark ? "#263449" : "#E2E8F0"}`,
              borderRadius: 12,
              color: dark ? "#FFFFFF" : "#0F172A",
              fontSize: 12,
            }}
            formatter={(value) => [
              `${Number(value).toFixed(1)}%`,
              "Memory",
            ]}
          />
          <Line
            type="monotone"
            dataKey="retention"
            stroke="#38BDF8"
            strokeWidth={3}
            dot={false}
            activeDot={{
              r: 6,
              fill: "#38BDF8",
              stroke: dark ? "#050B18" : "#FFFFFF",
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const C = {
  brand: "#2062fa",
  brandSoft: "#b7cbfd",
  verified: "#146b43",
  warning: "#c27a10",
  danger: "#b42318",
  neutral: "#c5c8d0",
  ink: "#141b2d",
  muted: "#4a5368",
  hairline: "#e4e4df",
};

const tooltip = {
  contentStyle: {
    borderRadius: 10,
    border: "none",
    boxShadow: "0 8px 24px rgb(20 27 45 / 0.12)",
    fontSize: 12,
  },
  cursor: { fill: "rgb(32 98 250 / 0.06)" },
};

const axis = { fontSize: 11, fill: C.muted };

/** Donut of tasks by status, with a labelled legend so colour is never the only signal. */
export function TaskStatusChart({ counts }: { counts: Record<string, number> }) {
  const data = [
    { name: "Done", value: counts.done ?? 0, color: C.verified },
    { name: "In progress", value: counts.in_progress ?? 0, color: C.brand },
    { name: "Blocked", value: counts.blocked ?? 0, color: C.danger },
    { name: "Not started", value: counts.not_started ?? 0, color: C.neutral },
  ];
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto block-44 inline-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="95%"
              paddingAngle={2}
              stroke="none"
              animationDuration={900}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip {...tooltip} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-condensed text-3xl font-bold tabular">{total}</span>
          <span className="text-xs text-ink-muted">tasks</span>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span className="shrink-0 rounded-full block-3 inline-3" style={{ background: d.color }} />
            <span className="flex-1">{d.name}</span>
            <span className="font-semibold tabular">{d.value}</span>
            <span className="text-end text-xs text-ink-muted tabular inline-10">
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Planned (due by today) against approved actual progress, per live project. */
export function PlannedActualChart({
  data,
}: {
  data: { code: string; name: string; planned: number; actual: number }[];
}) {
  return (
    <div style={{ blockSize: Math.max(180, data.length * 56 + 60) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }} barGap={3}>
          <CartesianGrid horizontal={false} stroke={C.hairline} />
          <XAxis type="number" domain={[0, 100]} unit="%" tick={axis} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="code" tick={axis} width={72} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} formatter={(v) => `${v}%`} labelFormatter={(code) => data.find((d) => d.code === code)?.name ?? code} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="planned" name="Planned" fill={C.brandSoft} radius={[0, 4, 4, 0]} barSize={12} animationDuration={900} />
          <Bar dataKey="actual" name="Actual" fill={C.brand} radius={[0, 4, 4, 0]} barSize={12} animationDuration={1100} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Open issues by severity. */
export function SeverityChart({ counts }: { counts: Record<string, number> }) {
  const data = [
    { name: "Critical", value: counts.critical ?? 0, color: C.danger },
    { name: "High", value: counts.high ?? 0, color: C.warning },
    { name: "Medium", value: counts.medium ?? 0, color: C.brand },
    { name: "Low", value: counts.low ?? 0, color: C.neutral },
  ];
  return (
    <div className="block-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, left: -20 }}>
          <CartesianGrid vertical={false} stroke={C.hairline} />
          <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="value" name="Open issues" radius={[6, 6, 0, 0]} barSize={36} animationDuration={900} label={{ position: "top", fontSize: 12, fill: C.ink }}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { fmtCompact } from "@/lib/utils";

export interface DonutDatum {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  data,
  centerValue,
  centerLabel,
  height = 220,
}: {
  data: DonutDatum[];
  centerValue?: string;
  centerLabel?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }} className="relative">
      <ResponsiveContainer>
        <PieChart>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              fontSize: 12,
            }}
            formatter={(v: number, name) => [fmtCompact(v), name]}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="none"
          >
            {data.map((d) => (
              <Cell key={d.label} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {centerValue && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="num text-2xl font-semibold">{centerValue}</div>
          {centerLabel && (
            <div className="text-[11px] uppercase tracking-wide text-ink-muted dark:text-ink-mutedDark">
              {centerLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function DonutLegend({ data }: { data: DonutDatum[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ul className="mt-2 space-y-1.5 text-sm">
      {data.map((d) => {
        const pct = total === 0 ? 0 : (d.value / total) * 100;
        return (
          <li key={d.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: d.color }}
                aria-hidden
              />
              <span className="text-ink dark:text-ink-dark">{d.label}</span>
            </span>
            <span className="num text-ink-muted dark:text-ink-mutedDark">
              {fmtCompact(d.value)} <span className="text-[10px]">({pct.toFixed(0)}%)</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

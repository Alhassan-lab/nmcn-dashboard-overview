"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtCompact } from "@/lib/utils";

interface Series {
  key: string;
  label: string;
  color: string;
}

type XFormat = "yearMonthShort" | "yearShort" | "none";

const FORMATTERS: Record<XFormat, (v: string) => string> = {
  yearMonthShort: (v) => (v.length >= 7 ? `${v.slice(5)}/${v.slice(2, 4)}` : v),
  yearShort: (v) => (v.length >= 4 ? v.slice(2) : v),
  none: (v) => v,
};

export function AreaTrend({
  data,
  xKey,
  series,
  height = 240,
  xFormat = "none",
}: {
  data: readonly object[];
  xKey: string;
  series: Series[];
  height?: number;
  xFormat?: XFormat;
}) {
  const formatter = FORMATTERS[xFormat];
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <AreaChart data={data as object[]} margin={{ top: 10, right: 8, left: 4, bottom: 4 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: string) => formatter(v)}
            tick={{ fontSize: 11, fill: "currentColor", opacity: 0.7 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={42}
            tickFormatter={(v) => fmtCompact(v as number)}
            tick={{ fontSize: 11, fill: "currentColor", opacity: 0.7 }}
          />
          <Tooltip
            cursor={{ stroke: "currentColor", strokeOpacity: 0.15 }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              fontSize: 12,
            }}
            formatter={(v: number) => fmtCompact(v)}
          />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#grad-${s.key})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

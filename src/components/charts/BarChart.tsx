"use client";

import {
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { fmtCompact } from "@/lib/utils";

interface Series {
  key: string;
  label: string;
  color: string;
}

export function StackedBarChart({
  data,
  xKey,
  series,
  height = 260,
  layout = "horizontal",
}: {
  data: readonly object[];
  xKey: string;
  series: Series[];
  height?: number;
  layout?: "horizontal" | "vertical";
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <RBarChart
          data={data as object[]}
          layout={layout}
          margin={{ top: 4, right: 8, left: 4, bottom: 4 }}
          barCategoryGap={layout === "horizontal" ? 16 : 4}
        >
          <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
          {layout === "horizontal" ? (
            <>
              <XAxis
                dataKey={xKey}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "currentColor", opacity: 0.7 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={42}
                tickFormatter={(v) => fmtCompact(v as number)}
                tick={{ fontSize: 11, fill: "currentColor", opacity: 0.7 }}
              />
            </>
          ) : (
            <>
              <XAxis
                type="number"
                tickFormatter={(v) => fmtCompact(v as number)}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "currentColor", opacity: 0.7 }}
              />
              <YAxis
                type="category"
                dataKey={xKey}
                tickLine={false}
                axisLine={false}
                width={140}
                tick={{ fontSize: 11, fill: "currentColor", opacity: 0.85 }}
              />
            </>
          )}
          <Tooltip
            cursor={{ fill: "currentColor", fillOpacity: 0.05 }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              fontSize: 12,
            }}
            formatter={(v: number) => fmtCompact(v)}
          />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              stackId="stack"
              name={s.label}
              fill={s.color}
              radius={i === series.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
            />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SimpleBarChart({
  data,
  xKey,
  yKey,
  color,
  height = 240,
}: {
  data: readonly object[];
  xKey: string;
  yKey: string;
  color: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <RBarChart data={data as object[]} margin={{ top: 4, right: 8, left: 4, bottom: 4 }}>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={false}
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
            cursor={{ fill: "currentColor", fillOpacity: 0.05 }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              fontSize: 12,
            }}
            formatter={(v: number) => fmtCompact(v)}
          />
          <Bar dataKey={yKey} fill={color} radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} />
            ))}
          </Bar>
        </RBarChart>
      </ResponsiveContainer>
    </div>
  );
}

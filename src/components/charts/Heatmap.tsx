"use client";

import { useMemo } from "react";
import { extent } from "d3-array";
import { fmtCompact, fmtDate } from "@/lib/utils";

interface Datum {
  date: string;
  value: number;
}

function colorFor(t: number) {
  const h = 158;
  const s = 70;
  const l = 95 - t * 60;
  return `hsl(${h} ${s}% ${l.toFixed(0)}%)`;
}

export function CalendarHeatmap({
  data,
  weeks = 26,
}: {
  data: Datum[];
  weeks?: number;
}) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - weeks * 7 + 1);
  while (start.getDay() !== 1) start.setDate(start.getDate() - 1);

  const map = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of data) m.set(d.date, d.value);
    return m;
  }, [data]);

  const days = useMemo(() => {
    const arr: { date: string; value: number; col: number; row: number }[] = [];
    const cursor = new Date(start);
    for (let col = 0; col < weeks; col++) {
      for (let row = 0; row < 7; row++) {
        const iso = cursor.toISOString().slice(0, 10);
        const day = (cursor.getDay() + 6) % 7;
        arr.push({ date: iso, value: map.get(iso) ?? 0, col, row: day });
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return arr;
  }, [start, weeks, map]);

  const [, maxV] = extent(days, (d) => d.value);
  const max = maxV ?? 1;

  const cell = 14;
  const gap = 3;
  const width = weeks * (cell + gap);
  const height = 7 * (cell + gap);

  return (
    <div className="overflow-x-auto scrollbar-thin">
      <svg width={width} height={height + 24} className="text-ink dark:text-ink-dark">
        {days.map((d) => {
          const t = max === 0 ? 0 : Math.min(1, d.value / max);
          const x = d.col * (cell + gap);
          const y = d.row * (cell + gap);
          return (
            <g key={`${d.date}`}>
              <rect
                x={x}
                y={y}
                width={cell}
                height={cell}
                rx={3}
                ry={3}
                fill={d.value === 0 ? "currentColor" : colorFor(t)}
                fillOpacity={d.value === 0 ? 0.06 : 1}
              >
                <title>{`${fmtDate(d.date)} — ${fmtCompact(d.value)} licences`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
        <span>Less</span>
        {[0.05, 0.25, 0.5, 0.75, 1].map((t) => (
          <span
            key={t}
            className="inline-block h-3 w-3 rounded-[3px]"
            style={{ background: t === 0.05 ? "rgba(0,0,0,0.06)" : colorFor(t) }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

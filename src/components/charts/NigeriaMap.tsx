"use client";

import { useMemo } from "react";
import Link from "next/link";
import { scaleSequential } from "d3-scale";
import { extent } from "d3-array";
import { cn, fmtCompact } from "@/lib/utils";
import { STATES } from "@/lib/data/geo";

interface CellPlacement {
  id: string;
  name: string;
  zone: string;
  row: number;
  col: number;
}

const LAYOUT: CellPlacement[] = [
  { id: "SO", name: "Sokoto", zone: "North West", row: 0, col: 2 },
  { id: "KE", name: "Kebbi", zone: "North West", row: 0, col: 1 },
  { id: "ZA", name: "Zamfara", zone: "North West", row: 0, col: 3 },
  { id: "KT", name: "Katsina", zone: "North West", row: 0, col: 4 },
  { id: "JI", name: "Jigawa", zone: "North West", row: 0, col: 5 },
  { id: "YO", name: "Yobe", zone: "North East", row: 0, col: 6 },
  { id: "BO", name: "Borno", zone: "North East", row: 0, col: 7 },
  { id: "NI", name: "Niger", zone: "North Central", row: 1, col: 2 },
  { id: "KD", name: "Kaduna", zone: "North West", row: 1, col: 3 },
  { id: "KN", name: "Kano", zone: "North West", row: 1, col: 4 },
  { id: "BA", name: "Bauchi", zone: "North East", row: 1, col: 5 },
  { id: "GO", name: "Gombe", zone: "North East", row: 1, col: 6 },
  { id: "AD", name: "Adamawa", zone: "North East", row: 1, col: 7 },
  { id: "KW", name: "Kwara", zone: "North Central", row: 2, col: 1 },
  { id: "FC", name: "FCT", zone: "FCT", row: 2, col: 2 },
  { id: "NA", name: "Nasarawa", zone: "North Central", row: 2, col: 3 },
  { id: "PL", name: "Plateau", zone: "North Central", row: 2, col: 4 },
  { id: "TA", name: "Taraba", zone: "North East", row: 2, col: 6 },
  { id: "OY", name: "Oyo", zone: "South West", row: 3, col: 0 },
  { id: "OS", name: "Osun", zone: "South West", row: 3, col: 1 },
  { id: "EK", name: "Ekiti", zone: "South West", row: 3, col: 2 },
  { id: "KO", name: "Kogi", zone: "North Central", row: 3, col: 3 },
  { id: "BE", name: "Benue", zone: "North Central", row: 3, col: 4 },
  { id: "EN", name: "Enugu", zone: "South East", row: 3, col: 5 },
  { id: "EB", name: "Ebonyi", zone: "South East", row: 3, col: 6 },
  { id: "OG", name: "Ogun", zone: "South West", row: 4, col: 0 },
  { id: "LA", name: "Lagos", zone: "South West", row: 4, col: 1 },
  { id: "ON", name: "Ondo", zone: "South West", row: 4, col: 2 },
  { id: "ED", name: "Edo", zone: "South South", row: 4, col: 3 },
  { id: "AN", name: "Anambra", zone: "South East", row: 4, col: 4 },
  { id: "AB", name: "Abia", zone: "South East", row: 4, col: 5 },
  { id: "IM", name: "Imo", zone: "South East", row: 4, col: 6 },
  { id: "DE", name: "Delta", zone: "South South", row: 5, col: 3 },
  { id: "BY", name: "Bayelsa", zone: "South South", row: 5, col: 4 },
  { id: "RI", name: "Rivers", zone: "South South", row: 5, col: 5 },
  { id: "AK", name: "Akwa Ibom", zone: "South South", row: 5, col: 6 },
  { id: "CR", name: "Cross River", zone: "South South", row: 5, col: 7 },
];

function blendHsl(t: number) {
  const start = { h: 152, s: 30, l: 96 };
  const end = { h: 158, s: 70, l: 32 };
  const h = start.h + (end.h - start.h) * t;
  const s = start.s + (end.s - start.s) * t;
  const l = start.l + (end.l - start.l) * t;
  return `hsl(${h.toFixed(0)} ${s.toFixed(0)}% ${l.toFixed(0)}%)`;
}

export interface MapDatum {
  stateId: string;
  value: number;
}

export function NigeriaChoropleth({
  data,
  label,
  hrefBase,
  height = 360,
}: {
  data: MapDatum[];
  label: string;
  hrefBase?: string;
  height?: number;
}) {
  const lookup = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of data) m.set(d.stateId, d.value);
    return m;
  }, [data]);

  const [minV, maxV] = useMemo(() => {
    const [a, b] = extent(data, (d) => d.value);
    return [a ?? 0, b ?? 1];
  }, [data]);

  const color = useMemo(
    () =>
      scaleSequential((t) => blendHsl(Math.max(0, Math.min(1, t)))).domain([minV, maxV]),
    [minV, maxV],
  );

  const rows = 6;
  const cols = 8;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          height,
        }}
      >
        {LAYOUT.map((cell) => {
          const v = lookup.get(cell.id) ?? 0;
          const bg = color(v);
          const dark = v > (minV + maxV) / 1.8;
          const content = (
            <div
              className={cn(
                "h-full w-full rounded-lg p-2 flex flex-col justify-between transition-colors",
                "border border-black/5 dark:border-white/10",
                "hover:ring-2 hover:ring-brand-500/40 hover:ring-offset-1 hover:ring-offset-canvas",
                "dark:hover:ring-offset-canvas-dark",
              )}
              style={{ background: bg }}
              title={`${cell.name}: ${fmtCompact(v)}`}
            >
              <span
                className={cn(
                  "text-[10px] font-semibold tracking-wide",
                  dark ? "text-white/90" : "text-ink/80",
                )}
              >
                {cell.id}
              </span>
              <span
                className={cn(
                  "num text-[11px] font-medium",
                  dark ? "text-white" : "text-ink/85",
                )}
              >
                {fmtCompact(v)}
              </span>
            </div>
          );
          return (
            <div
              key={cell.id}
              style={{
                gridColumnStart: cell.col + 1,
                gridRowStart: cell.row + 1,
              }}
              className="min-h-0"
            >
              {hrefBase ? (
                <Link href={`${hrefBase}?state=${cell.id}`} className="block h-full">
                  {content}
                </Link>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
      <Legend min={minV} max={maxV} label={label} />
    </div>
  );
}

function Legend({ min, max, label }: { min: number; max: number; label: string }) {
  const steps = 8;
  return (
    <div className="flex items-center justify-between gap-3 text-xs text-ink-muted dark:text-ink-mutedDark">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <span className="num">{fmtCompact(min)}</span>
        <div className="flex h-2 w-32 overflow-hidden rounded-full">
          {Array.from({ length: steps }).map((_, i) => (
            <div
              key={i}
              className="flex-1"
              style={{ background: blendHsl(i / (steps - 1)) }}
            />
          ))}
        </div>
        <span className="num">{fmtCompact(max)}</span>
      </div>
    </div>
  );
}

export { STATES as MAP_STATES };

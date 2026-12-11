"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, todayISO, type DayInfo } from "@/lib/availability";
import { cn, formatDate } from "@/lib/utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Live availability calendar — respects lead times, daily capacity and
 * blocked dates (via GET /api/availability).
 */
export function AvailabilityCalendar({
  lead,
  value,
  onSelect,
  minDate,
}: {
  lead: number;
  value?: string;
  onSelect: (date: string) => void;
  minDate?: string;
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [days, setDays] = useState<Record<string, DayInfo>>({});
  const [loading, setLoading] = useState(false);

  const from = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    return addDays(first.toISOString().slice(0, 10), -3);
  }, [cursor]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const url = `/api/availability?from=${from}&days=42&lead=${lead}`;
    fetch(url)
      .then((r) => r.json())
      .then((data: { availability?: DayInfo[] }) => {
        if (cancelled) return;
        const map: Record<string, DayInfo> = {};
        for (const d of data.availability ?? []) map[d.date] = d;
        setDays(map);
      })
      .catch(() => {
        if (!cancelled) setDays({});
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [from, lead]);

  const grid = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const startPad = first.getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();
    const cells: (string | null)[] = Array(startPad).fill(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(new Date(y, m, d).toISOString().slice(0, 10));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  const earliest = minDate ?? addDays(todayISO(), lead);
  const canGoBack =
    cursor.getFullYear() > new Date().getFullYear() ||
    cursor.getMonth() > new Date().getMonth();

  return (
    <div className="rounded-[22px] border border-champagne-soft bg-white/75 p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft text-cocoa-soft transition enabled:hover:border-raspberry enabled:hover:text-raspberry disabled:opacity-30"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="display text-lg" aria-live="polite">
          {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          aria-label="Next month"
          className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="label-caps !text-[9px] text-cocoa-faint py-1">
            {w}
          </span>
        ))}
        {grid.map((date, i) => {
          if (!date) return <span key={`pad-${i}`} />;
          const info = days[date];
          const isPast = date < earliest;
          const disabled = !info || !info.available || isPast || loading;
          const selected = value === date;
          const reason =
            info?.reason === "full"
              ? "Fully booked"
              : info?.reason === "blocked"
                ? "Blocked"
                : isPast
                  ? "Too soon for this lead time"
                  : undefined;
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(date)}
              title={reason ?? (info?.left != null ? `${info.left} slots left` : formatDate(date))}
              aria-label={`${formatDate(date)}${reason ? ` — ${reason}` : ""}`}
              aria-pressed={selected}
              className={cn(
                "relative aspect-square rounded-xl text-sm font-semibold transition-all duration-200",
                selected
                  ? "bg-raspberry text-white shadow-glow scale-105"
                  : !disabled
                    ? "bg-white text-cocoa ring-1 ring-champagne-soft hover:ring-raspberry hover:-translate-y-0.5"
                    : "bg-blush-soft/60 text-cocoa-faint/60 line-through decoration-blush-deep"
              )}
            >
              {date.slice(8)}
              {!disabled && info && info.left <= 2 && !selected && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-champagne-soft pt-3 text-[0.68rem] font-semibold text-cocoa-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-gold" /> almost full
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blush-deep" /> unavailable
        </span>
        <span className="ml-auto">{loading ? "Checking…" : "Live availability"}</span>
      </div>
    </div>
  );
}

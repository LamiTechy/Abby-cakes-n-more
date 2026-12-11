"use client";

import { CalendarPlus } from "lucide-react";

const WINDOW_START: Record<string, [number, number]> = {
  morning: [8, 0],
  midday: [11, 0],
  afternoon: [14, 0],
  evening: [17, 0],
};

function icsDate(d: Date): string {
  return (
    d.getUTCFullYear().toString() +
    String(d.getUTCMonth() + 1).padStart(2, "0") +
    String(d.getUTCDate()).padStart(2, "0") +
    "T" +
    String(d.getUTCHours()).padStart(2, "0") +
    String(d.getUTCMinutes()).padStart(2, "0") +
    "00Z"
  );
}

export function AddToCalendar({
  date,
  timeWindow,
  code,
  title = "Abby Cakes delivery",
}: {
  date: string;
  timeWindow: string;
  code: string;
  title?: string;
}) {
  const download = () => {
    const [h, m] = WINDOW_START[timeWindow] ?? [10, 0];
    const start = new Date(`${date}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Abby Cakes//EN",
      "BEGIN:VEVENT",
      `UID:${code}@abbycakes.ng`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end)}`,
      `SUMMARY:${title} (${code})`,
      "DESCRIPTION:Your celebration with Abby Cakes & More. Track it in the app.",
      "LOCATION:Lagos, Nigeria",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abby-${code}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={download} className="btn btn-secondary">
      <CalendarPlus size={16} /> Add to calendar
    </button>
  );
}

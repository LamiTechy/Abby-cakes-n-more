"use client";

import { useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";

type State = "idle" | "busy" | "done" | "error";

export function CustomRequestForm({
  defaultType = "custom-cake",
}: {
  defaultType?: "custom-cake" | "decor";
}) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    contact: "",
    type: defaultType as "custom-cake" | "decor",
    description: "",
    size: "",
    eventDate: "",
    budget: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/custom-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          contact: form.contact,
          type: form.type,
          description: form.description,
          size: form.size || undefined,
          eventDate: form.eventDate || undefined,
          budget: form.budget ? Number(form.budget) : undefined,
          photos: [],
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Something went wrong");
      }
      setState("done");
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  if (state === "done") {
    return (
      <div className="rounded-sheet border border-champagne-soft bg-white/85 p-6 text-center shadow-soft">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-raspberry text-white">
          <CheckCircle2 size={30} />
        </span>
        <h3 className="display mt-4 text-[1.35rem]">Request received!</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-cocoa-soft">
          A member of the studio will review it and reply with a quote — usually within 24
          hours on studio days.
        </p>
        <button
          onClick={() => {
            setState("idle");
            setForm({
              name: "",
              contact: "",
              type: "custom-cake",
              description: "",
              size: "",
              eventDate: "",
              budget: "",
            });
          }}
          className="btn btn-ghost mt-5"
        >
          Send another request
        </button>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-champagne-soft bg-white/90 px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20";

  return (
    <form
      onSubmit={submit}
      className="rounded-sheet border border-champagne-soft bg-white/85 p-5 shadow-soft"
    >
      <div className="mb-4 flex gap-2">
        {(
          [
            { id: "custom-cake", label: "Custom cake" },
            { id: "decor", label: "Decor request" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setForm((f) => ({ ...f, type: t.id }))}
            aria-pressed={form.type === t.id}
            className={`flex-1 rounded-full border px-4 py-2.5 text-sm font-bold transition ${
              form.type === t.id
                ? "border-raspberry bg-raspberry text-white shadow-glow"
                : "border-champagne-soft bg-white text-cocoa-soft hover:border-raspberry/40"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label-caps mb-1.5 block text-cocoa-faint">Your name</span>
          <input
            required
            value={form.name}
            onChange={set("name")}
            placeholder="Amara O."
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="label-caps mb-1.5 block text-cocoa-faint">Phone or email</span>
          <input
            required
            value={form.contact}
            onChange={set("contact")}
            placeholder="0803 000 0000"
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="label-caps mb-1.5 block text-cocoa-faint">
            {form.type === "custom-cake" ? "Size / servings" : "Space size"}
          </span>
          <input
            value={form.size}
            onChange={set("size")}
            placeholder={form.type === "custom-cake" ? '3-tier, ~80 guests' : "Living room, 5×4m"}
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="label-caps mb-1.5 block text-cocoa-faint">Event date</span>
          <input
            type="date"
            value={form.eventDate}
            onChange={set("eventDate")}
            className={inputCls}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="label-caps mb-1.5 block text-cocoa-faint">Budget (₦, optional)</span>
          <input
            type="number"
            min={5000}
            step={1000}
            value={form.budget}
            onChange={set("budget")}
            placeholder="150000"
            className={inputCls}
          />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="label-caps mb-1.5 block text-cocoa-faint">Tell us what you&apos;re picturing</span>
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={set("description")}
          placeholder="Colors, theme, vibes, references — the more you share, the closer the quote."
          className={`${inputCls} resize-none`}
        />
      </label>

      {state === "error" && (
        <p role="alert" className="mt-3 rounded-xl bg-raspberry-soft px-4 py-2.5 text-sm font-semibold text-raspberry-dark">
          {error}
        </p>
      )}

      <button type="submit" disabled={state === "busy"} className="btn btn-primary mt-4 w-full">
        {state === "busy" ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Sending…
          </>
        ) : (
          <>
            <Send size={16} /> Send my request
          </>
        )}
      </button>
      <p className="mt-2.5 text-center text-[0.7rem] text-cocoa-faint">
        No commitment — quotes are free, and we&apos;ll say so if it&apos;s not our thing.
      </p>
    </form>
  );
}

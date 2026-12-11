"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  ImagePlus,
  Loader2,
  Lock,
  Minus,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { CatalogueItem } from "@/data/items";
import {
  addLine,
  patchDraft,
  removeLine,
  updateLine,
  useDraft,
  type DraftLine,
} from "@/lib/order-draft";
import { computeLinePrice, defaultConfig, type ItemConfig } from "@/lib/pricing";
import { TIME_WINDOWS, todayISO, addDays } from "@/lib/availability";
import { BUSINESS, ZONES } from "@/lib/config";
import { AvailabilityCalendar } from "@/components/order/AvailabilityCalendar";
import { ItemImg } from "@/components/ItemImg";
import { naira, cn, formatDate, itemImage } from "@/lib/utils";

const STEPS = ["Items", "Date", "Details", "Message", "Review"] as const;

async function fileToDataUrl(file: File, max = 1024): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.72);
}

async function uploadPhoto(file: File): Promise<string> {
  // Prefer a presigned R2 upload; fall back to an inline downscaled photo.
  try {
    const res = await fetch("/api/upload-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        size: file.size,
        kind: "inspiration",
      }),
    });
    const data = (await res.json()) as { uploadUrl?: string; publicUrl?: string; fallback?: boolean };
    if (!data.fallback && data.uploadUrl) {
      await fetch(data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      return data.publicUrl!;
    }
  } catch {
    /* fall through to inline */
  }
  return fileToDataUrl(file);
}

export function OrderFlow({
  items,
  mode = "page",
  initialItem,
  initialConfig,
  onClose,
  title = "Make It Abby",
}: {
  items: CatalogueItem[];
  mode?: "page" | "sheet";
  initialItem?: CatalogueItem;
  initialConfig?: ItemConfig;
  onClose?: () => void;
  title?: string;
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const draft = useDraft();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payChoice, setPayChoice] = useState<"deposit" | "full">("deposit");
  const [promoInput, setPromoInput] = useState("");
  const [promoState, setPromoState] = useState<{ code: string; percent: number } | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const seeded = useRef(false);

  // contact details (persisted between sessions)
  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");

  /* seed (or refresh) the line when opened from an item page */
  useEffect(() => {
    if (!initialItem || seeded.current) return;
    seeded.current = true;
    const existing = draft.lines.find((l) => l.slug === initialItem.slug);
    const config = initialConfig ?? existing?.config ?? defaultConfig(initialItem);
    addLine({
      slug: initialItem.slug,
      name: initialItem.name,
      kind: initialItem.kind,
      image: itemImage(initialItem),
      qty: existing?.qty ?? 1,
      unitPrice: computeLinePrice(initialItem, config),
      config,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialItem]);

  /* keep unit prices in sync when lines change is handled at add time */

  const minLead = useMemo(() => {
    let lead = 1;
    for (const l of draft.lines) {
      const item = items.find((i) => i.slug === l.slug);
      if (item) lead = Math.max(lead, item.leadTimeDays);
    }
    return lead;
  }, [draft.lines, items]);

  const hasDecor = draft.lines.some((l) => l.kind === "decor");
  const hasCake = draft.lines.some((l) => l.kind === "cake");

  const subtotal = draft.lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const discountPct = promoState?.percent ?? 0;
  const discount = discountPct ? Math.round(subtotal * (discountPct / 100)) : 0;
  const deliveryFee =
    draft.deliveryType === "pickup" || draft.deliveryType === undefined
      ? 0
      : ZONES.find((z) => z.id === draft.zone)?.fee ?? 0;
  const total = subtotal - discount + deliveryFee;
  const deposit = Math.round(total * (BUSINESS.depositPercent / 100));

  const canContinue = (): boolean => {
    const nameOk = customerName.trim().length >= 2;
    const phoneOk = /^[0-9+\-\s()]{7,}$/.test(phone.trim());
    const contactOk =
      draft.deliveryType === "pickup" || Boolean(draft.contactPerson?.trim());
    const addressOk =
      draft.deliveryType === "pickup" ? true : Boolean(draft.address?.trim() && draft.zone);

    switch (step) {
      case 0:
        return draft.lines.length > 0;
      case 1:
        return Boolean(draft.date && draft.timeWindow);
      case 2:
        return nameOk && phoneOk && contactOk && addressOk;
      case 3:
        return true;
      case 4:
        return agreed && !submitting;
      default:
        return false;
    }
  };

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("abby-contact");
      if (saved) {
        const c = JSON.parse(saved);
        setPhone(c.phone ?? "");
        setCustomerName(c.name ?? "");
        setEmail(c.email ?? "");
      }
    } catch {
      /* ignore */
    }
  }, []);

  const persistContact = () => {
    sessionStorage.setItem(
      "abby-contact",
      JSON.stringify({ phone, name: customerName, email })
    );
  };

  const next = () => {
    if (!canContinue()) return;
    persistContact();
    setError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  };

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const res = await fetch(`/api/promos?code=${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .catch(() => ({ valid: false, percent: 0 }));
    if (res.valid) {
      setPromoState({ code: res.code, percent: res.percent });
      patchDraft({ promoCode: res.code });
    } else {
      setPromoState(null);
      setError("That code isn't valid — try SWEET10 for 10% off your first order.");
    }
  };

  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    persistContact();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: draft.lines.map((l) => ({ slug: l.slug, qty: l.qty, config: l.config })),
          pay: payChoice,
          customerName: customerName.trim(),
          email: email.trim() || undefined,
          phone: phone.trim(),
          orderDate: draft.date,
          timeWindow: draft.timeWindow,
          deliveryType: draft.deliveryType ?? "delivery",
          zone: draft.zone,
          area: draft.area,
          address: draft.address?.trim() || "Pickup from studio",
          contactPerson: draft.contactPerson?.trim(),
          recipientName: draft.recipientName?.trim(),
          message: draft.message,
          cardText: draft.cardText,
          inscription: draft.inscription,
          secretNote: draft.secretNote,
          inspirationPhotos: draft.inspirationPhotos,
          promoCode: draft.promoCode,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        paymentUrl?: string;
        code?: string;
        demo?: boolean;
      };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — please try again.");
        if (data.error && /booked|notice|blocked/i.test(data.error)) setStep(1);
        return;
      }
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }
      // demo confirmation
      router.push(`/order/confirm?code=${data.code}`);
    } catch {
      setError("Network hiccup — check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const current = draft.inspirationPhotos ?? [];
    const room = 3 - current.length;
    const picked = Array.from(files).slice(0, room);
    const urls: string[] = [];
    for (const f of picked) {
      if (!f.type.startsWith("image/")) continue;
      if (f.size > 8 * 1024 * 1024) continue;
      urls.push(await uploadPhoto(f));
    }
    patchDraft({ inspirationPhotos: [...current, ...urls] });
    setUploading(false);
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className={cn("flex h-full flex-col", mode === "page" && "min-h-dvh bg-cream")}>
      {/* header */}
      <header className="shrink-0 border-b border-champagne-soft/70 bg-cream/90 px-5 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-2xl items-center gap-3 pb-3">
          {mode === "page" ? (
            <button
              onClick={() => router.back()}
              aria-label="Go back"
              className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft hover:border-raspberry hover:text-raspberry"
            >
              <ArrowLeft size={16} />
            </button>
          ) : (
            <span className="w-9" />
          )}
          <div className="min-w-0 flex-1 text-center">
            <p className="label-caps text-gold-dark">{title}</p>
            <p className="truncate text-sm font-semibold text-cocoa">
              {STEPS[step]} · {step + 1} of {STEPS.length}
            </p>
          </div>
          {mode === "sheet" ? (
            <button
              onClick={onClose}
              aria-label="Close order"
              className="grid h-9 w-9 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft hover:border-raspberry hover:text-raspberry"
            >
              <X size={16} />
            </button>
          ) : (
            <span className="w-9" />
          )}
        </div>
        <div className="mx-auto h-1 max-w-2xl overflow-hidden rounded-full bg-blush-soft">
          <motion.div
            className="h-full rounded-full bg-raspberry"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 30 }}
          />
        </div>
        <div className="hide-scrollbar mx-auto flex max-w-2xl gap-1.5 overflow-x-auto py-2.5">
          {STEPS.map((s, i) => (
            <button
              key={s}
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={cn(
                "label-caps !text-[9px] rounded-full px-2.5 py-1 transition",
                i === step
                  ? "bg-raspberry text-white"
                  : i < step
                    ? "bg-blush text-raspberry"
                    : "text-cocoa-faint"
              )}
            >
              {i < step ? "✓ " : ""}
              {s}
            </button>
          ))}
        </div>
      </header>

      {/* body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <StepItems
                  items={items}
                  pickerOpen={pickerOpen}
                  setPickerOpen={setPickerOpen}
                />
              )}
              {step === 1 && (
                <StepDate lead={minLead} earliest={addDays(todayISO(), minLead)} />
              )}
              {step === 2 && (
                <StepDetails
                  hasDecor={hasDecor}
                  phone={phone}
                  setPhone={setPhone}
                  customerName={customerName}
                  setCustomerName={setCustomerName}
                  email={email}
                  setEmail={setEmail}
                />
              )}
              {step === 3 && <StepMessage hasCake={hasCake} uploading={uploading} onFiles={addPhotos} />}
              {step === 4 && (
                <StepReview
                  subtotal={subtotal}
                  discount={discount}
                  promoState={promoState}
                  promoInput={promoInput}
                  setPromoInput={setPromoInput}
                  applyPromo={applyPromo}
                  deliveryFee={deliveryFee}
                  total={total}
                  deposit={deposit}
                  payChoice={payChoice}
                  setPayChoice={setPayChoice}
                  agreed={agreed}
                  setAgreed={setAgreed}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-raspberry/30 bg-raspberry-soft px-4 py-3 text-sm font-semibold text-raspberry-dark"
            >
              {error}
            </div>
          )}
        </div>
      </div>

      {/* footer */}
      <footer className="shrink-0 border-t border-champagne-soft bg-cream/95 px-5 pb-[max(env(safe-area-inset-bottom),0.9rem)] pt-3 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          {step > 0 && (
            <button onClick={back} className="btn btn-secondary !px-4" aria-label="Previous step">
              <ArrowLeft size={16} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            {step < 4 ? (
              <button
                onClick={next}
                disabled={!canContinue()}
                className="btn btn-primary w-full"
              >
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!canContinue()}
                className="btn btn-primary w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Reserving your date…
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    {payChoice === "deposit"
                      ? `Pay deposit ${naira(deposit)}`
                      : `Pay full ${naira(total)}`}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        {step === 4 && (
          <p className="mx-auto mt-2 max-w-2xl text-center text-[0.68rem] text-cocoa-faint">
            Secured by Paystack · card, bank transfer &amp; USSD · balance before delivery
          </p>
        )}
      </footer>
    </div>
  );
}

/* ─────────────── Step 1: items ─────────────── */

function StepItems({
  items,
  pickerOpen,
  setPickerOpen,
}: {
  items: CatalogueItem[];
  pickerOpen: boolean;
  setPickerOpen: (v: boolean) => void;
}) {
  const draft = useDraft();

  return (
    <div>
      <h2 className="display text-2xl">What are we making?</h2>
      <p className="mt-1 text-sm text-cocoa-soft">
        Your selections, priced live. Add a cake, some decor and a surprise — one order, one date.
      </p>

      <ul className="mt-5 space-y-3">
        {draft.lines.map((line) => (
          <li
            key={line.slug}
            className="flex gap-3.5 rounded-[22px] border border-champagne-soft bg-white/80 p-3"
          >
            <span className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
              <ItemImg src={line.image} alt={line.name} sizes="80px" className="h-full w-full" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="display truncate text-base leading-tight">{line.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-cocoa-faint">
                    {summaryOf(line)}
                  </p>
                </div>
                <button
                  onClick={() => removeLine(line.slug)}
                  aria-label={`Remove ${line.name}`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-cocoa-faint transition hover:bg-raspberry-soft hover:text-raspberry"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="inline-flex items-center gap-1 rounded-full border border-champagne-soft bg-cream px-1.5 py-1">
                  <button
                    onClick={() => updateLine(line.slug, { qty: Math.max(1, line.qty - 1) })}
                    aria-label="Decrease quantity"
                    className="grid h-6 w-6 place-items-center rounded-full text-cocoa-soft hover:bg-blush"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-5 text-center text-sm font-bold">{line.qty}</span>
                  <button
                    onClick={() => updateLine(line.slug, { qty: Math.min(99, line.qty + 1) })}
                    aria-label="Increase quantity"
                    className="grid h-6 w-6 place-items-center rounded-full text-cocoa-soft hover:bg-blush"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-sm font-bold text-raspberry">
                  {naira(line.unitPrice * line.qty)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {draft.lines.length === 0 && (
        <div className="rounded-[22px] border border-dashed border-champagne bg-white/60 p-8 text-center">
          <Gift className="mx-auto text-gold-dark" />
          <p className="mt-2 font-semibold">Your order is empty</p>
          <p className="text-sm text-cocoa-faint">Pick something sweet to get started.</p>
        </div>
      )}

      <button
        onClick={() => setPickerOpen(!pickerOpen)}
        className="mt-4 w-full rounded-[22px] border border-dashed border-champagne bg-blush-soft/60 px-4 py-3.5 text-sm font-bold text-raspberry transition hover:bg-blush-soft"
      >
        {pickerOpen ? "Done adding" : "+ Add another item"}
      </button>

      {pickerOpen && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {items
            .filter((i) => !draft.lines.some((l) => l.slug === i.slug))
            .map((item) => (
              <button
                key={item.slug}
                onClick={() => {
                  const config = defaultConfig(item);
                  addLine({
                    slug: item.slug,
                    name: item.name,
                    kind: item.kind,
                    image: itemImage(item),
                    qty: 1,
                    unitPrice: computeLinePrice(item, config),
                    config,
                  });
                }}
                className="group overflow-hidden rounded-2xl border border-champagne-soft bg-white text-left transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <span className="block aspect-[4/3] overflow-hidden">
                  <ItemImg
                    src={itemImage(item)}
                    alt={item.name}
                    sizes="160px"
                    imgClassName="transition duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="block px-2.5 py-2">
                  <span className="block truncate text-xs font-bold text-cocoa">{item.name}</span>
                  <span className="block text-[0.7rem] font-semibold text-raspberry">
                    from {naira(item.priceFrom)}
                  </span>
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

function summaryOf(line: DraftLine): string {
  const c = line.config;
  if (c.kind === "cake") {
    return [c.flavour, c.filling, c.inscription ? `“${c.inscription}”` : null]
      .filter(Boolean)
      .join(" · ");
  }
  if (c.kind === "decor") {
    return c.addons.length ? `+ ${c.addons.length} add-ons · ${c.venue}` : c.venue;
  }
  return c.contents.slice(0, 3).join(", ") + (c.contents.length > 3 ? "…" : "");
}

/* ─────────────── Step 2: date ─────────────── */

function StepDate({ lead, earliest }: { lead: number; earliest: string }) {
  const draft = useDraft();
  return (
    <div>
      <h2 className="display text-2xl">When do you need it?</h2>
      <p className="mt-1 text-sm text-cocoa-soft">
        {lead === 0
          ? "Same-day is available until 12pm — grab it before it goes."
          : `This order needs ${lead} day${lead > 1 ? "s" : ""} of notice, so the earliest we can deliver is ${formatDate(earliest)}.`}
      </p>
      <div className="mt-5">
        <AvailabilityCalendar
          lead={lead}
          value={draft.date}
          minDate={earliest}
          onSelect={(date) => patchDraft({ date })}
        />
      </div>

      <fieldset className="mt-5">
        <legend className="label-caps mb-2.5 text-gold-dark">Time window</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {TIME_WINDOWS.map((w) => {
            const active = draft.timeWindow === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => patchDraft({ timeWindow: w.id })}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-left transition",
                  active
                    ? "border-raspberry bg-raspberry text-white shadow-glow"
                    : "border-champagne-soft bg-white/80 hover:border-raspberry"
                )}
              >
                <span className="block text-sm font-bold">{w.label}</span>
                <span
                  className={cn(
                    "block text-xs",
                    active ? "text-blush" : "text-cocoa-faint"
                  )}
                >
                  {w.hint}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {draft.date && (
        <p className="mt-4 rounded-2xl bg-blush-soft px-4 py-3 text-sm text-cocoa-soft">
          <Sparkles size={13} className="mr-1.5 inline text-gold-dark" />
          <strong className="text-cocoa">{formatDate(draft.date)}</strong> ·{" "}
          {TIME_WINDOWS.find((w) => w.id === draft.timeWindow)?.label ?? "time to be confirmed"}
        </p>
      )}
    </div>
  );
}

/* ─────────────── Step 3: details ─────────────── */

function StepDetails({
  hasDecor,
  phone,
  setPhone,
  customerName,
  setCustomerName,
  email,
  setEmail,
}: {
  hasDecor: boolean;
  phone: string;
  setPhone: (v: string) => void;
  customerName: string;
  setCustomerName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
}) {
  const draft = useDraft();
  const inputCls =
    "w-full rounded-2xl border border-champagne-soft bg-white/85 px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none";

  return (
    <div>
      <h2 className="display text-2xl">Where are we surprising them?</h2>
      <p className="mt-1 text-sm text-cocoa-soft">
        Delivery or setup — we&apos;ll arrive early and quietly.
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {(["delivery", hasDecor ? "setup" : null, "pickup"] as const)
          .filter(Boolean)
          .map((t) => {
            const active = (draft.deliveryType ?? "delivery") === t;
            const label = t === "delivery" ? "Delivery" : t === "setup" ? "On-site setup" : "Studio pickup";
            return (
              <button
                key={t}
                type="button"
                onClick={() => patchDraft({ deliveryType: t as "delivery" | "setup" | "pickup" })}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-3 text-xs font-bold transition",
                  active
                    ? "border-raspberry bg-raspberry text-white"
                    : "border-champagne-soft bg-white/80 hover:border-raspberry"
                )}
              >
                {label}
              </button>
            );
          })}
      </div>

      <div className="mt-5 space-y-3.5">
        <div>
          <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-name">
            Your name
          </label>
          <input
            id="ob-name"
            className={inputCls}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Adaeze Okonkwo"
            autoComplete="name"
          />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-phone">
              Phone (WhatsApp)
            </label>
            <input
              id="ob-phone"
              className={inputCls}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 000 0000"
              inputMode="tel"
              autoComplete="tel"
            />
          </div>
          <div>
            <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-email">
              Email (for receipt)
            </label>
            <input
              id="ob-email"
              type="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
        </div>

        {draft.deliveryType !== "pickup" && (
          <>
            <div>
              <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-zone">
                Delivery zone
              </label>
              <select
                id="ob-zone"
                className={inputCls}
                value={draft.zone ?? ""}
                onChange={(e) => {
                  const zone = e.target.value;
                  patchDraft({ zone: zone || undefined, area: undefined });
                }}
              >
                <option value="">Choose your area…</option>
                {ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} — {naira(z.fee)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-area">
                Area / landmark
              </label>
              <input
                id="ob-area"
                className={inputCls}
                value={draft.area ?? ""}
                onChange={(e) => patchDraft({ area: e.target.value })}
                placeholder="Lekki Phase 1, near Ademola Adetokunbo"
              />
            </div>
          </>
        )}

        <div>
          <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-address">
            {draft.deliveryType === "pickup" ? "Anything we should know?" : "Full address"}
          </label>
          <textarea
            id="ob-address"
            rows={2}
            className={inputCls}
            value={draft.address ?? ""}
            onChange={(e) => patchDraft({ address: e.target.value })}
            placeholder={
              draft.deliveryType === "pickup"
                ? "Pickup window, gate code, etc."
                : "House/flat number, street, gate description…"
            }
          />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-contact">
              Contact person on ground
            </label>
            <input
              id="ob-contact"
              className={inputCls}
              value={draft.contactPerson ?? ""}
              onChange={(e) => patchDraft({ contactPerson: e.target.value })}
              placeholder="Who meets our rider?"
            />
          </div>
          <div>
            <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-recipient">
              Recipient&apos;s name (if different)
            </label>
            <input
              id="ob-recipient"
              className={inputCls}
              value={draft.recipientName ?? ""}
              onChange={(e) => patchDraft({ recipientName: e.target.value })}
              placeholder="The birthday girl"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-champagne-soft bg-blush-soft/70 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 h-4.5 w-4.5 accent-[#C2185B]"
              checked={Boolean(draft.secretNote && draft.secretNote.startsWith("!"))}
              onChange={(e) =>
                patchDraft({
                  secretNote: e.target.checked
                    ? `! Keep it a secret — ${draft.secretNote?.replace(/^! Keep it a secret — /, "") ?? "don't ring the bell, call the contact person"}`
                    : draft.secretNote?.replace(/^! Keep it a secret — /, ""),
                })
              }
            />
            <span className="text-sm">
              <strong className="block text-cocoa">Keep it a secret 🤫</strong>
              <span className="text-cocoa-soft">
                Our rider won&apos;t ring the bell or say who it&apos;s from until the moment is
                right.
              </span>
            </span>
          </label>
          <textarea
            rows={2}
            className="mt-3 w-full rounded-xl border border-champagne-soft bg-white/85 px-3.5 py-2.5 text-sm focus:border-raspberry focus:outline-none"
            value={(draft.secretNote ?? "").replace(/^! Keep it a secret — /, "")}
            onChange={(e) =>
              patchDraft({
                secretNote: (draft.secretNote?.startsWith("!") ? "! Keep it a secret — " : "") + e.target.value,
              })
            }
            placeholder="Special instructions: call the neighbour, hide behind the sofa…"
            aria-label="Special instructions"
          />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Step 4: message ─────────────── */

function StepMessage({
  hasCake,
  uploading,
  onFiles,
}: {
  hasCake: boolean;
  uploading: boolean;
  onFiles: (files: FileList | null) => Promise<void>;
}) {
  const draft = useDraft();
  const inputCls =
    "w-full rounded-2xl border border-champagne-soft bg-white/85 px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none";

  return (
    <div>
      <h2 className="display text-2xl">Say it your way</h2>
      <p className="mt-1 text-sm text-cocoa-soft">
        Card words, cake inscription, inspiration photos — all optional, all yours.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-msg">
            Message for them
          </label>
          <textarea
            id="ob-msg"
            rows={3}
            className={inputCls}
            maxLength={500}
            value={draft.message ?? ""}
            onChange={(e) => patchDraft({ message: e.target.value })}
            placeholder="Happy birthday, my love. Here's to another year of you…"
          />
          <p className="mt-1 text-right text-[0.68rem] text-cocoa-faint">
            {(draft.message ?? "").length}/500
          </p>
        </div>

        <div>
          <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-card">
            Words for the card (we handwrite them)
          </label>
          <textarea
            id="ob-card"
            rows={2}
            className={inputCls}
            maxLength={400}
            value={draft.cardText ?? ""}
            onChange={(e) => patchDraft({ cardText: e.target.value })}
            placeholder="To the finest mother on earth — love, Dara."
          />
        </div>

        {hasCake && (
          <div>
            <label className="label-caps mb-1.5 block text-gold-dark" htmlFor="ob-insc">
              Cake inscription
            </label>
            <input
              id="ob-insc"
              className={inputCls}
              maxLength={40}
              value={draft.inscription ?? ""}
              onChange={(e) => patchDraft({ inscription: e.target.value })}
              placeholder="Happy 30th, Ezinne!"
            />
          </div>
        )}

        <div>
          <p className="label-caps mb-2 text-gold-dark">Inspiration photos (max 3)</p>
          <div className="flex flex-wrap gap-3">
            {(draft.inspirationPhotos ?? []).map((src, i) => (
              <span key={i} className="relative h-24 w-24 overflow-hidden rounded-2xl ring-1 ring-champagne-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Inspiration ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  onClick={() =>
                    patchDraft({
                      inspirationPhotos: (draft.inspirationPhotos ?? []).filter((_, j) => j !== i),
                    })
                  }
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-cocoa/70 text-white"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            {(draft.inspirationPhotos ?? []).length < 3 && (
              <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-champagne bg-white/70 text-cocoa-faint transition hover:border-raspberry hover:text-raspberry">
                {uploading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    <ImagePlus size={20} />
                    <span className="mt-1 text-[0.6rem] font-bold">Add</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => onFiles(e.target.files)}
                />
              </label>
            )}
          </div>
          <p className="mt-2 text-[0.7rem] text-cocoa-faint">
            Screenshots, Pinterest pins, a photo of last year&apos;s cake — anything that helps us
            nail it.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Step 5: review ─────────────── */

function StepReview({
  subtotal,
  discount,
  promoState,
  promoInput,
  setPromoInput,
  applyPromo,
  deliveryFee,
  total,
  deposit,
  payChoice,
  setPayChoice,
  agreed,
  setAgreed,
}: {
  subtotal: number;
  discount: number;
  promoState: { code: string; percent: number } | null;
  promoInput: string;
  setPromoInput: (v: string) => void;
  applyPromo: () => Promise<void>;
  deliveryFee: number;
  total: number;
  deposit: number;
  payChoice: "deposit" | "full";
  setPayChoice: (v: "deposit" | "full") => void;
  agreed: boolean;
  setAgreed: (v: boolean) => void;
}) {
  const draft = useDraft();

  return (
    <div>
      <h2 className="display text-2xl">One last look</h2>
      <p className="mt-1 text-sm text-cocoa-soft">
        {formatDate(draft.date!)} ·{" "}
        {TIME_WINDOWS.find((w) => w.id === draft.timeWindow)?.label} ·{" "}
        {draft.deliveryType === "pickup" ? "Studio pickup" : draft.deliveryType === "setup" ? "On-site setup" : "Delivery"}
      </p>

      <ul className="mt-5 space-y-2.5">
        {draft.lines.map((l) => (
          <li
            key={l.slug}
            className="flex items-center gap-3 rounded-2xl border border-champagne-soft bg-white/80 p-3"
          >
            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
              <ItemImg src={l.image} alt="" sizes="48px" className="h-full w-full" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-cocoa">{l.name}</p>
              <p className="truncate text-xs text-cocoa-faint">{summaryOf(l)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-raspberry">{naira(l.unitPrice * l.qty)}</p>
              {l.qty > 1 && <p className="text-[0.65rem] text-cocoa-faint">× {l.qty}</p>}
            </div>
          </li>
        ))}
      </ul>

      {/* promo */}
      <div className="mt-4 flex gap-2">
        <input
          value={promoInput}
          onChange={(e) => setPromoInput(e.target.value)}
          placeholder="Promo code"
          aria-label="Promo code"
          className="flex-1 rounded-full border border-champagne-soft bg-white/85 px-4 py-2.5 text-sm uppercase tracking-wider focus:border-raspberry focus:outline-none"
        />
        <button onClick={applyPromo} className="btn btn-secondary !py-2.5">
          Apply
        </button>
      </div>

      <dl className="mt-5 space-y-2 rounded-[22px] border border-champagne-soft bg-white/80 p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-cocoa-soft">Subtotal</dt>
          <dd className="font-semibold">{naira(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-raspberry">
            <dt>
              Promo {promoState?.code} (−{promoState?.percent}%)
            </dt>
            <dd className="font-semibold">−{naira(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-cocoa-soft">
            {draft.deliveryType === "pickup" ? "Pickup" : "Delivery fee"}
          </dt>
          <dd className="font-semibold">{deliveryFee ? naira(deliveryFee) : "Free"}</dd>
        </div>
        <div className="flex justify-between border-t border-champagne-soft pt-2.5 text-base">
          <dt className="font-bold">Total</dt>
          <dd className="font-bold text-raspberry">{naira(total)}</dd>
        </div>
      </dl>

      <fieldset className="mt-5">
        <legend className="label-caps mb-2.5 text-gold-dark">How would you like to pay?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPayChoice("deposit")}
            aria-pressed={payChoice === "deposit"}
            className={cn(
              "rounded-2xl border p-4 text-left transition",
              payChoice === "deposit"
                ? "border-raspberry bg-raspberry text-white shadow-glow"
                : "border-champagne-soft bg-white/80 hover:border-raspberry"
            )}
          >
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <Rocket size={14} /> Deposit · {BUSINESS.depositPercent}%
            </span>
            <span className={cn("mt-1 block text-lg font-black", payChoice === "deposit" ? "text-white" : "text-raspberry")}>
              {naira(deposit)}
            </span>
            <span className={cn("mt-0.5 block text-[0.7rem]", payChoice === "deposit" ? "text-blush" : "text-cocoa-faint")}>
              Balance {naira(total - deposit)} before delivery
            </span>
          </button>
          <button
            type="button"
            onClick={() => setPayChoice("full")}
            aria-pressed={payChoice === "full"}
            className={cn(
              "rounded-2xl border p-4 text-left transition",
              payChoice === "full"
                ? "border-raspberry bg-raspberry text-white shadow-glow"
                : "border-champagne-soft bg-white/80 hover:border-raspberry"
            )}
          >
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <ShieldCheck size={14} /> Pay in full
            </span>
            <span className={cn("mt-1 block text-lg font-black", payChoice === "full" ? "text-white" : "text-raspberry")}>
              {naira(total)}
            </span>
            <span className={cn("mt-0.5 block text-[0.7rem]", payChoice === "full" ? "text-blush" : "text-cocoa-faint")}>
              Nothing more to pay
            </span>
          </button>
        </div>
      </fieldset>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-champagne-soft bg-blush-soft/60 p-4">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4.5 w-4.5 accent-[#C2185B]"
        />
        <span className="text-xs leading-relaxed text-cocoa-soft">
          I&apos;ve read the{" "}
          <a href="/policies" target="_blank" className="font-bold text-raspberry underline">
            delivery &amp; cancellation policies
          </a>{" "}
          — lead times, deposits, reschedules and refunds. My date is held once the deposit clears.
        </span>
      </label>

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-[0.7rem] text-cocoa-faint">
        <Lock size={12} /> Paystack-secured · card, bank transfer &amp; USSD
      </p>
    </div>
  );
}

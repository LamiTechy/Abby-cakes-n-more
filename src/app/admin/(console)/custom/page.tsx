import type { Metadata } from "next";
import { getAdminRequests } from "@/app/admin/data";
import { setCustomRequestForm } from "@/app/admin/actions";
import { naira, formatDate, timeAgo, cn, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Custom requests" };

const STATUSES = ["new", "quoted", "approved", "declined"] as const;

const CHIP: Record<string, string> = {
  new: "bg-blush text-raspberry",
  quoted: "bg-champagne-soft text-gold-dark",
  approved: "bg-emerald-100 text-emerald-700",
  declined: "bg-raspberry-soft text-raspberry-dark",
};

export default async function AdminCustomPage() {
  const requests = await getAdminRequests();

  return (
    <div className="space-y-5">
      <header>
        <h1 className="display text-[1.8rem] leading-tight">Custom requests</h1>
        <p className="mt-1 text-sm text-cocoa-faint">
          {requests.length} total · quote, approve or decline — the customer hears back on
          WhatsApp.
        </p>
      </header>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-champagne bg-white/70 px-6 py-16 text-center text-sm text-cocoa-faint">
          No requests yet. The form on /contact lands here.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {requests.map((r) => {
            const isPhone = /^[\d+\-\s()]{7,}$/.test(r.contact);
            return (
              <article
                key={r.id}
                className="flex flex-col rounded-2xl border border-champagne-soft bg-white p-4 shadow-soft sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[1.05rem] font-bold text-cocoa">{r.name}</h2>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider",
                          CHIP[r.status] ?? "bg-blush-soft text-cocoa-soft"
                        )}
                      >
                        {r.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-cocoa-faint">
                      {r.type === "custom-cake" ? "Custom cake" : "Decor request"} ·{" "}
                      {timeAgo(r.createdAt)}
                    </p>
                  </div>
                  {isPhone && (
                    <a
                      href={whatsappLink(r.contact.replace(/\D/g, ""), `Hi ${r.name}! Abby here about your request 🎂`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary !px-3.5 !py-2 !text-xs"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>

                <p className="mt-3 rounded-xl bg-blush-soft/60 p-3 text-sm leading-relaxed text-cocoa-soft">
                  {r.description}
                </p>

                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-cocoa-faint">
                  <div>
                    <dt className="font-bold uppercase tracking-wider">Contact</dt>
                    <dd className="text-cocoa-soft">{r.contact}</dd>
                  </div>
                  {r.eventDate && (
                    <div>
                      <dt className="font-bold uppercase tracking-wider">Event</dt>
                      <dd className="text-cocoa-soft">{formatDate(r.eventDate)}</dd>
                    </div>
                  )}
                  {r.budget ? (
                    <div>
                      <dt className="font-bold uppercase tracking-wider">Budget</dt>
                      <dd className="text-cocoa-soft">{naira(r.budget)}</dd>
                    </div>
                  ) : null}
                  {r.size && (
                    <div>
                      <dt className="font-bold uppercase tracking-wider">Size</dt>
                      <dd className="text-cocoa-soft">{r.size}</dd>
                    </div>
                  )}
                </dl>

                <form action={setCustomRequestForm} className="mt-3 border-t border-champagne-soft pt-3">
                  <input type="hidden" name="id" value={r.id} />
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="block">
                      <span className="label-caps mb-1 block text-cocoa-faint">Status</span>
                      <select
                        name="status"
                        defaultValue={r.status}
                        className="rounded-full border border-champagne-soft bg-white px-3.5 py-2 text-xs font-bold text-cocoa focus:border-raspberry focus:outline-none"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="label-caps mb-1 block text-cocoa-faint">Quote (₦)</span>
                      <input
                        name="quote"
                        type="number"
                        min={0}
                        step={1000}
                        defaultValue={r.quote ?? ""}
                        placeholder="e.g. 85000"
                        className="w-32 rounded-full border border-champagne-soft bg-white px-3.5 py-2 text-xs font-bold text-cocoa placeholder:font-normal placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none"
                      />
                    </label>
                    <button className="btn btn-primary !px-4 !py-2 !text-xs">Save</button>
                  </div>
                  <label className="mt-2 block">
                    <span className="label-caps mb-1 block text-cocoa-faint">
                      Note to customer
                    </span>
                    <input
                      name="adminMessage"
                      defaultValue={r.adminMessage ?? ""}
                      placeholder="e.g. Quote includes delivery to VI."
                      className="w-full rounded-xl border border-champagne-soft bg-white px-3.5 py-2 text-xs text-cocoa placeholder:text-cocoa-faint/70 focus:border-raspberry focus:outline-none"
                    />
                  </label>
                </form>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

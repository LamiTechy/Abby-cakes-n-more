import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { setItemFlagForm } from "@/app/admin/actions";
import { r2Enabled } from "@/lib/storage";
import { ItemImg } from "@/components/ItemImg";
import { AddDesign } from "./AddDesign";
import { naira, cn, itemImage } from "@/lib/utils";

export const metadata: Metadata = { title: "Catalogue" };

function ToggleForm({
  slug,
  flag,
  value,
  label,
  active,
}: {
  slug: string;
  flag: "featured" | "trending" | "archived";
  value: boolean;
  label: string;
  active: boolean;
}) {
  return (
    <form action={setItemFlagForm}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="flag" value={flag} />
      <input type="hidden" name="value" value={String(!value)} />
      <button
        className={cn(
          "rounded-full border px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider transition",
          active
            ? flag === "archived"
              ? "border-raspberry bg-raspberry text-white"
              : "border-raspberry bg-blush text-raspberry"
            : "border-champagne-soft bg-white text-cocoa-faint hover:border-raspberry/40"
        )}
        title={`Toggle ${label}`}
      >
        {label}
      </button>
    </form>
  );
}

export default async function AdminItemsPage() {
  const items = await listItems({ includeArchived: true });
  const demo = !process.env.DATABASE_URL;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="display text-[1.8rem] leading-tight">Catalogue</h1>
        <p className="mt-1 text-sm text-cocoa-faint">
          {items.length} designs · flag what shows on the home shelves.
        </p>
      </header>

      {demo && (
        <div className="rounded-2xl border border-champagne bg-champagne-soft px-4 py-3 text-sm text-gold-dark">
          <strong>Demo mode:</strong> flags are read-only without a database. Connect Neon and
          these toggles save instantly.
        </div>
      )}

      <AddDesign r2Enabled={r2Enabled} />

      <div className="space-y-3">
        {items.map((item) => (
          <article
            key={item.slug}
            className={cn(
              "flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-3.5 shadow-soft",
              item.archived ? "border-raspberry/30 opacity-70" : "border-champagne-soft"
            )}
          >
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-blush-soft ring-1 ring-champagne-soft">
              <ItemImg src={itemImage(item)} alt="" sizes="64px" className="h-full w-full" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-cocoa">{item.name}</h2>
                <span className="rounded-full bg-blush-soft px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wider text-raspberry">
                  {item.kind}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-cocoa-faint">{item.tagline}</p>
              <p className="mt-1 text-xs text-cocoa-soft">
                <strong className="text-raspberry">from {naira(item.priceFrom)}</strong>
                {" · "}
                {item.sameDay ? "same day" : `${item.leadTimeDays}d lead`}
                {" · "}
                {item.reviews.length} reviews
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <ToggleForm
                slug={item.slug}
                flag="featured"
                value={Boolean(item.featured)}
                label="Featured"
                active={Boolean(item.featured)}
              />
              <ToggleForm
                slug={item.slug}
                flag="trending"
                value={Boolean(item.trending)}
                label="Trending"
                active={Boolean(item.trending)}
              />
              <ToggleForm
                slug={item.slug}
                flag="archived"
                value={Boolean(item.archived)}
                label={item.archived ? "Archived" : "Archive"}
                active={Boolean(item.archived)}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

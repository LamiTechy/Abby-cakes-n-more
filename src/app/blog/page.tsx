import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { posts } from "@/data/posts";
import { ItemImg } from "@/components/ItemImg";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Ideas journal",
  description:
    "Cake maths, surprise timing and styling tricks from the Abby Cakes & More studio in Lagos.",
};

export default function BlogPage() {
  const [lead, ...rest] = posts;

  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -right-16 top-16 h-48 w-48 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Ideas journal</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            Sweet ideas, properly explained
          </h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            Sizing, timing, styling and care notes from the studio — the stuff we tell friends
            before they plan a party.
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-7 max-w-2xl px-5 sm:px-8">
        {/* lead post */}
        <Link
          href={`/blog/${lead.slug}`}
          className="group block overflow-hidden rounded-sheet border border-champagne-soft bg-white/80 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <span className="relative block aspect-[16/10] overflow-hidden bg-blush-soft">
            <ItemImg
              src={lead.image}
              alt={lead.title}
              sizes="(max-width: 768px) 100vw, 720px"
              priority
              className="h-full w-full"
              imgClassName="transition-transform duration-700 group-hover:scale-105"
            />
          </span>
          <span className="block p-5">
            <span className="flex items-center gap-3 text-[0.66rem] font-bold uppercase tracking-widest text-gold-dark">
              {lead.tag}
              <span className="text-cocoa-faint">{formatDate(lead.date, { year: undefined })}</span>
            </span>
            <span className="display mt-1.5 block text-[1.4rem] leading-tight">{lead.title}</span>
            <span className="mt-2 block text-sm leading-relaxed text-cocoa-soft">
              {lead.excerpt}
            </span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-raspberry">
              Read it <ArrowRight size={14} />
            </span>
          </span>
        </Link>

        {/* rest */}
        <div className="mt-5 space-y-4">
          {rest.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group flex gap-4 rounded-2xl border border-champagne-soft bg-white/75 p-4 transition hover:-translate-y-0.5 hover:border-raspberry/40 hover:shadow-soft"
            >
              <span className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-blush-soft">
                <ItemImg
                  src={p.image}
                  alt={p.title}
                  sizes="96px"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-widest text-gold-dark">
                  {p.tag}
                  <span className="flex items-center gap-1 text-cocoa-faint">
                    <Clock size={10} /> {p.readMins} min
                  </span>
                </span>
                <span className="display mt-1 block text-[1.1rem] leading-snug">{p.title}</span>
                <span className="mt-1 line-clamp-2 block text-[0.8rem] text-cocoa-faint">
                  {p.excerpt}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

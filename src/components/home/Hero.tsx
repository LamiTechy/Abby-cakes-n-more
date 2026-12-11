"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, Star, Zap } from "lucide-react";
import { ItemImg } from "@/components/ItemImg";
import { Sparkle } from "@/components/brand";
import { naira, itemImage } from "@/lib/utils";
import type { CatalogueItem } from "@/data/items";

const HERO_IMAGES = [
  "/img/hero-1.jpg",
  "/img/hero-2.jpg",
  "/img/hero-3.jpg",
  "/img/hero-4.jpg",
];

export function Hero({ items }: { items: CatalogueItem[] }) {
  const reduce = useReducedMotion();
  const trending = items.filter((i) => i.trending).slice(0, 3);

  return (
    <section className="grain relative overflow-hidden pb-10 pt-5">
      <div className="blob -left-20 -top-16 h-64 w-64 bg-blush" />
      <div className="blob -right-16 top-40 h-56 w-56 bg-champagne-soft" />
      <div className="blob bottom-0 left-1/3 h-44 w-44 bg-raspberry-soft" />

      {/* wordmark */}
      <div className="relative z-10 flex items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Abby Cakes & More home" className="flex flex-col leading-none">
          <span className="font-script text-[2.6rem] leading-none text-raspberry">Abby</span>
          <span className="label-caps mt-1 text-cocoa" style={{ letterSpacing: "0.3em" }}>
            Cakes &amp; More
          </span>
        </Link>
        <span className="hidden rounded-full border border-champagne-soft bg-white/70 px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-dark sm:inline-flex">
          Lagos · Est. with love
        </span>
      </div>

      {/* collage */}
      <div className="relative z-10 mt-6 px-5 sm:px-8">
        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {HERO_IMAGES.map((src, i) => (
            <motion.div
              key={src}
              initial={reduce ? false : { opacity: 0, y: 30, rotate: i % 2 ? 2.5 : -2.5 }}
              animate={{ opacity: 1, y: 0, rotate: i % 2 ? 2.5 : -2.5 }}
              transition={{ delay: 0.15 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={`relative overflow-hidden rounded-[26px] ring-1 ring-white/80 shadow-soft ${
                i % 2 ? "sm:mt-8" : ""
              } ${i > 1 ? "hidden sm:block" : ""}`}
            >
              <ItemImg
                src={src}
                alt="A recent Abby Cakes celebration"
                sizes="(max-width: 640px) 50vw, 25vw"
                className="aspect-[3/4] sm:aspect-[4/5]"
                priority={i < 2}
              />
              <span className="absolute inset-0 rounded-[26px] ring-1 ring-inset ring-champagne/30" />
            </motion.div>
          ))}
          <motion.span
            aria-hidden
            className="absolute -right-1 -top-3 text-gold"
            animate={reduce ? undefined : { scale: [1, 1.25, 1], rotate: [0, 12, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkle className="h-6 w-6" />
          </motion.span>
        </div>
      </div>

      {/* copy */}
      <div className="relative z-10 mx-auto mt-8 max-w-6xl px-5 sm:px-8">
        <p className="label-caps text-gold-dark">Celebration studio · Lagos</p>
        <h1 className="display mt-3 max-w-xl text-[2.6rem] leading-[1.02] sm:text-[3.6rem]">
          Your person deserves the{" "}
          <span className="relative whitespace-nowrap text-raspberry">
            gasp
            <svg
              viewBox="0 0 200 12"
              className="absolute -bottom-1 left-0 w-full"
              aria-hidden
              preserveAspectRatio="none"
            >
              <path
                d="M2 8c40-6 120-8 196-4"
                stroke="#C9A96A"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
          .
        </h1>
        <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-cocoa-soft">
          Custom cakes, dream decor and surprise packages — designed, delivered and timed to the
          minute. <em className="text-cocoa">Celebrate it. We&apos;ll handle the rest.</em>
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link href="/order" className="btn btn-primary text-[1rem]">
            Make It Abby <ArrowRight size={17} />
          </Link>
          <Link href="/explore" className="btn btn-secondary text-[1rem]">
            Explore designs
          </Link>
        </div>

        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem] font-semibold text-cocoa-soft">
          <li className="inline-flex items-center gap-1.5">
            <Star size={13} className="fill-gold text-gold" /> 4.9 from 200+ celebrations
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Zap size={13} className="text-raspberry" /> Same-day drops until 12pm
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Sparkles size={13} className="text-gold-dark" /> Pay 50% to confirm
          </li>
        </ul>

        {trending.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="label-caps text-cocoa-faint">Hot right now</span>
            {trending.map((t) => (
              <Link
                key={t.slug}
                href={`/item/${t.slug}`}
                className="group inline-flex items-center gap-2 rounded-full border border-champagne-soft bg-white/75 py-1.5 pl-1.5 pr-4 text-xs font-bold text-cocoa transition hover:border-raspberry hover:shadow-soft"
              >
                <span className="h-7 w-7 overflow-hidden rounded-full">
                  <ItemImg
                    src={itemImage(t)}
                    alt=""
                    sizes="28px"
                    className="h-full w-full"
                  />
                </span>
                {t.name} <span className="text-raspberry">{naira(t.priceFrom)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

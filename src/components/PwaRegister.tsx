"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Mark } from "@/components/brand";

/**
 * Registers the service worker and shows the branded splash
 * (first visit per session only; skipped under prefers-reduced-motion).
 */
export function PwaRegister() {
  const reduce = useReducedMotion();
  const [splash, setSplash] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const register = () => {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .catch(() => {
            /* offline still works via browser cache */
          });
      };
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register, { once: true });
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem("abby-splash") === "1";
    } catch {
      /* ignore */
    }
    if (!seen && !reduce) {
      setSplash(true);
      const t = setTimeout(() => {
        setSplash(false);
        try {
          sessionStorage.setItem("abby-splash", "1");
        } catch {
          /* ignore */
        }
      }, 1400);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {splash && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-cream grain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeOut" } }}
          aria-hidden="true"
        >
          <div className="blob h-56 w-56 -left-16 top-10 bg-blush" />
          <div className="blob h-44 w-44 -right-10 bottom-16 bg-champagne-soft" />
          <motion.div
            className="relative z-10 flex flex-col items-center"
            initial={{ scale: 0.92, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 18 }}
          >
            <Mark className="h-20 w-20 animate-floaty" />
            <p className="font-script text-raspberry mt-4 text-6xl leading-none">Abby</p>
            <p className="label-caps text-cocoa mt-2" style={{ letterSpacing: "0.34em" }}>
              Cakes &amp; More
            </p>
            <p className="mt-5 text-sm italic text-cocoa-soft">
              Celebrate it. We&apos;ll handle the rest.
            </p>
          </motion.div>
          <motion.span
            className="absolute left-1/3 top-1/3 h-2 w-2 rounded-full bg-gold"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.2 }}
          />
          <motion.span
            className="absolute right-1/3 bottom-1/3 h-2.5 w-2.5 rounded-full bg-raspberry"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.6] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.7 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

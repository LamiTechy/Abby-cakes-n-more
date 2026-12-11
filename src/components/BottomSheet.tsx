"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Springy bottom sheet — native-feel modal used by filters, the order
 * stepper and quick actions. Drag down (or Esc / backdrop) to dismiss.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  full = false,
  bare = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  full?: boolean;
  /** Render children edge-to-edge with no padding/scroll of their own —
   *  for screens that manage their own layout (e.g. the order stepper). */
  bare?: boolean;
}) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={title}>
          <motion.button
            aria-label="Close"
            className="absolute inset-0 bg-cocoa/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            className={cn(
              "absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-[0_-24px_60px_-24px_rgba(74,44,42,0.4)] ring-1 ring-champagne-soft",
              full && "top-0 max-w-none rounded-none"
            )}
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 36, mass: 0.9 }}
            drag={reduce || bare ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 140 || info.velocity.y > 700) onClose();
            }}
          >
            {!full && (
              <div className="flex shrink-0 flex-col items-center pt-3">
                <span className="h-1.5 w-11 rounded-full bg-blush-deep" aria-hidden />
              </div>
            )}
            {(title || eyebrow) && (
              <div className="flex shrink-0 items-start justify-between gap-4 px-6 pb-3 pt-4">
                <div>
                  {eyebrow && <p className="label-caps text-gold-dark">{eyebrow}</p>}
                  {title && <h2 className="display mt-1 text-2xl leading-tight">{title}</h2>}
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne-soft bg-white/80 text-cocoa-soft transition hover:border-raspberry hover:text-raspberry"
                >
                  <X size={17} />
                </button>
              </div>
            )}
            <div
              className={cn(
                bare
                  ? "min-h-0 flex-1 overflow-hidden"
                  : "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-4"
              )}
            >
              {children}
            </div>
            {footer && (
              <div className="shrink-0 border-t border-champagne-soft bg-cream/95 px-6 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 backdrop-blur">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

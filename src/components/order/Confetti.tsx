"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

const COLORS = ["#C2185B", "#F8D7DA", "#C9A96A", "#FFF8F1", "#F0BFC6", "#7D0F3E"];

/** Gentle confetti burst for the confirmation screen. Respects reduced motion. */
export function Confetti({ pieces = 60 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 2.4 + Math.random() * 2.2,
        size: 7 + Math.random() * 9,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 360,
        round: Math.random() > 0.6,
      })),
    [pieces]
  );

  if (reduce) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {bits.map((b) => (
        <motion.span
          key={b.id}
          initial={{ y: "-12vh", x: `${b.left}vw`, opacity: 1, rotate: 0 }}
          animate={{ y: "110vh", rotate: b.rotate + 720, opacity: [1, 1, 0.75] }}
          transition={{ duration: b.duration, delay: b.delay, ease: "easeIn" }}
          style={{
            position: "absolute",
            top: 0,
            width: b.size,
            height: b.round ? b.size : b.size * 0.55,
            background: b.color,
            borderRadius: b.round ? "999px" : "2px",
          }}
        />
      ))}
    </div>
  );
}

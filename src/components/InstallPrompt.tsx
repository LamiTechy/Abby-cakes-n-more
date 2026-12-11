"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X, Smartphone } from "lucide-react";
import { Mark } from "@/components/brand";
import { cn } from "@/lib/utils";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Pretty in-app "Add to Home Screen" banner:
 *  - Chromium: handles `beforeinstallprompt`
 *  - iOS Safari: shows manual instructions once
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [iosPrompt, setIosPrompt] = useState(false);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showIOSHowTo, setShowIOSHowTo] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("abby-install-dismissed");
    const alreadyInstalled =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      localStorage.getItem("abby-installed") === "1";

    if (alreadyInstalled) {
      setInstalled(true);
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      if (!dismissed) setVisible(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setVisible(false);
      localStorage.setItem("abby-installed", "1");
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isIOS && isSafari && !dismissed) {
      setIosPrompt(true);
      setVisible(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (iosPrompt) {
      setShowIOSHowTo((v) => !v);
      return;
    }
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") localStorage.setItem("abby-installed", "1");
    setVisible(false);
    setDeferred(null);
  };

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem("abby-install-dismissed", String(Date.now() + 7 * 864e5));
  };

  if (installed) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed inset-x-3 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom,0px)+0.75rem)] z-40 mx-auto max-w-md"
          role="dialog"
          aria-label="Add Abby Cakes to your home screen"
        >
          <div className="grain relative overflow-hidden rounded-[24px] border border-champagne-soft bg-white/90 p-4 shadow-lift backdrop-blur-xl">
            <button
              onClick={dismiss}
              aria-label="Dismiss install banner"
              className="absolute right-2.5 top-2.5 rounded-full p-1.5 text-cocoa-faint transition hover:bg-blush hover:text-cocoa"
            >
              <X size={16} />
            </button>
            <div className="flex items-center gap-3.5 pr-6">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cream ring-1 ring-champagne-soft">
                <Mark className="h-8 w-8" />
              </span>
              <div className="min-w-0">
                <p className="label-caps text-gold-dark">Abby Cakes &amp; More</p>
                <p className="mt-0.5 text-sm font-semibold text-cocoa">
                  {iosPrompt ? "Add to your home screen" : "Keep the sweetness one tap away"}
                </p>
                <p className="mt-0.5 text-xs text-cocoa-faint">
                  {iosPrompt
                    ? "Tap Share, then “Add to Home Screen”."
                    : "Install the app for faster ordering & offline access."}
                </p>
              </div>
            </div>
            {showIOSHowTo && iosPrompt && (
              <ol className="mt-3 space-y-1.5 rounded-2xl bg-blush-soft p-3 text-xs text-cocoa-soft">
                <li className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-raspberry text-[10px] font-bold text-white">
                    1
                  </span>
                  Tap the <strong>Share</strong> icon in Safari.
                </li>
                <li className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-raspberry text-[10px] font-bold text-white">
                    2
                  </span>
                  Choose <strong>Add to Home Screen</strong>.
                </li>
                <li className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-raspberry text-[10px] font-bold text-white">
                    3
                  </span>
                  Tap <strong>Add</strong> — done!
                </li>
              </ol>
            )}
            <div className="mt-3.5 flex gap-2">
              <button onClick={install} className="btn btn-primary flex-1 !py-2.5 text-sm">
                {iosPrompt ? (
                  <>
                    <Smartphone size={15} /> How to add
                  </>
                ) : (
                  <>
                    <Download size={15} /> Add to Home Screen
                  </>
                )}
              </button>
              <button
                onClick={dismiss}
                className={cn("btn btn-secondary !py-2.5 text-sm", iosPrompt && "hidden")}
              >
                Later
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

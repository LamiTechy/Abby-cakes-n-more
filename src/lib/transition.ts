"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

/**
 * Card → detail shared-element navigation using the View Transitions API.
 * Both sides set `viewTransitionName: vt-<slug>` so the photo morphs from
 * the card into the detail hero. Falls back to a plain push where the API
 * (or reduced motion) says no.
 */
export function sharedNavigate(
  router: AppRouterInstance,
  href: string,
  slug?: string
) {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canTransition =
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !reduce;

  if (!canTransition || !slug) {
    router.push(href);
    return;
  }

  document.startViewTransition(async () => {
    await router.push(href);
  });
}

export const vtStyle = (slug: string): React.CSSProperties => ({
  viewTransitionName: `vt-${slug}`,
});

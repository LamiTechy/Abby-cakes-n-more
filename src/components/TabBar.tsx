"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, Home, Receipt, User } from "lucide-react";
import { useSweetList } from "@/lib/sweet-list";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/sweet-list", label: "Sweet List", icon: Heart },
  { href: "/orders", label: "Orders", icon: Receipt },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function TabBar() {
  const pathname = usePathname();
  const sweet = useSweetList();

  // Admin has its own navigation
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-champagne-soft/50 shadow-[0_-10px_30px_-20px_rgba(74,44,42,0.35)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2 h-[var(--tabbar-h)]">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-300",
                  active ? "text-raspberry" : "text-cocoa-faint hover:text-cocoa-soft"
                )}
              >
                <span className="relative">
                  <Icon
                    size={21}
                    strokeWidth={active ? 2.4 : 1.8}
                    fill={active && label === "Sweet List" ? "currentColor" : "none"}
                  />
                  {label === "Sweet List" && sweet.length > 0 && (
                    <span
                      className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-raspberry px-1 text-[10px] font-bold text-white shadow"
                      aria-label={`${sweet.length} saved items`}
                    >
                      {sweet.length > 9 ? "9+" : sweet.length}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-semibold tracking-wide",
                    active ? "label-caps !text-[9px]" : ""
                  )}
                >
                  {label}
                </span>
                {active && (
                  <span className="absolute top-1.5 h-1 w-1 rounded-full bg-gold" aria-hidden />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

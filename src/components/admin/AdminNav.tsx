"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/custom", label: "Requests" },
  { href: "/admin/items", label: "Catalogue" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="hide-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition",
              active
                ? "bg-raspberry text-white shadow-soft"
                : "text-cocoa-soft hover:bg-blush-soft hover:text-raspberry"
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

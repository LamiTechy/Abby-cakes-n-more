import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { template: "%s · Abby Admin", default: "Abby Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/admin/login");

  return (
    <div className="min-h-dvh bg-cream-deep/60">
      <header className="sticky top-0 z-40 border-b border-champagne-soft bg-cream/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/admin" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-raspberry text-sm font-black text-white">
              A
            </span>
            <span className="hidden sm:block">
              <span className="display block text-[0.95rem] leading-none">Abby Admin</span>
              <span className="block text-[0.6rem] font-bold uppercase tracking-widest text-cocoa-faint">
                Studio console
              </span>
            </span>
          </Link>

          <AdminNav />

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
            className="ml-auto"
          >
            <button className="btn btn-secondary !px-4 !py-2 !text-xs">Sign out</button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

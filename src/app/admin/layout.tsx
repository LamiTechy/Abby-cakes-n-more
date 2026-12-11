import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s · Abby Admin", default: "Abby Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

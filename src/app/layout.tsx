import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans, Parisienne } from "next/font/google";
import "@/styles/globals.css";
import { TabBar } from "@/components/TabBar";
import { InstallPrompt } from "@/components/InstallPrompt";
import { PwaRegister } from "@/components/PwaRegister";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND, SITE_URL } from "@/lib/utils";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
});

const parisienne = Parisienne({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-parisienne",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.short}`,
  },
  description: `${BRAND.tagline} Custom cakes, event & room decoration and surprise packages in Lagos, Nigeria. Birthday cakes, proposals, hampers and more — ordered in a few taps.`,
  applicationName: BRAND.name,
  manifest: "/manifest.webmanifest",
  keywords: [
    "cakes Lagos",
    "custom cakes Nigeria",
    "birthday cake Lagos",
    "event decoration Lagos",
    "surprise packages",
    "proposal setup Lagos",
    "gift hampers Lagos",
    "Abby Cakes",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: "Custom cakes, event decor and surprise packages in Lagos. Browse, book and pay in a few taps.",
    images: [{ url: "/img/og.png", width: 1200, height: 630, alt: "Abby Cakes & More" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: "Custom cakes, event decor and surprise packages in Lagos.",
    images: ["/img/og.png"],
  },
  appleWebApp: {
    capable: true,
    title: BRAND.short,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: true },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF8F1",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const localBusinessLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: BRAND.name,
  description: `${BRAND.tagline} Custom cakes, event decoration and surprise packages in Lagos.`,
  url: SITE_URL,
  image: `${SITE_URL}/img/og.png`,
  telephone: "+2348000000000",
  priceRange: "₦₦",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lagos",
    addressCountry: "NG",
  },
  areaServed: "Lagos, Nigeria",
  sameAs: ["https://instagram.com/", "https://tiktok.com/"],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-NG"
      className={`${fraunces.variable} ${dmSans.variable} ${parisienne.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessLd) }}
        />
        <PwaRegister />
        <main className="pb-[calc(var(--tabbar-h)+env(safe-area-inset-bottom,0px)+0.5rem)]">
          {children}
          <SiteFooter />
        </main>
        <TabBar />
        <InstallPrompt />
      </body>
    </html>
  );
}

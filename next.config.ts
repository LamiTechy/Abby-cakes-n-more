import type { NextConfig } from "next";

// Allow the R2 public URL (pub-*.r2.dev or a custom domain) in next/image.
function r2Pattern(): { protocol: "http" | "https"; hostname: string; pathname: string } | undefined {
  try {
    const u = new URL(process.env.R2_PUBLIC_URL ?? "");
    if (!u.hostname) return undefined;
    return { protocol: u.protocol === "http:" ? "http" : "https", hostname: u.hostname, pathname: "/**" };
  } catch {
    return undefined;
  }
}
const extraRemote = r2Pattern();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80, 100],
    remotePatterns: [
      { protocol: "https", hostname: "pub-*.r2.dev" },
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(extraRemote ? [extraRemote] : []),
    ],
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Content-Type", value: "application/manifest+json" }],
      },
    ];
  },
};

export default nextConfig;

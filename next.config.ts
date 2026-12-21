import path from "path";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy compatible with the current site: Next.js inline
// bootstrap scripts, Razorpay checkout, Supabase (REST + realtime), Google Maps
// embeds, and product images/videos that may be hosted on any HTTPS origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://checkout.razorpay.com https://*.razorpay.com https://www.googletagmanager.com https://*.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' blob: https:",
  `connect-src 'self' https: wss:${isDev ? " ws:" : ""}`,
  "frame-src 'self' https://www.googletagmanager.com https://*.razorpay.com https://maps.google.com https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.razorpay.com",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

// Files in /public have no content hash in their name, so cache for a day and
// revalidate in the background rather than marking them immutable.
const publicAssetCache = [
  { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:file(.*\\.(?:png|jpg|jpeg|webp|avif|svg|gif|ico|mp4|webm|woff2))", headers: publicAssetCache },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/products/:slug",
        destination: "/product/:slug",
      },
    ];
  },
  // Free up RAM by quickly purging inactive pages from memory
  onDemandEntries: {
    maxInactiveAge: 15 * 1000,
    pagesBufferLength: 2,
  },
  experimental: {
    // Restrict worker counts based on available system memory to prevent freezing
    memoryBasedWorkersCount: true,
    // Optimize heavy packages so Next.js only transforms and holds imported items in RAM
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "clsx",
      "tailwind-merge",
    ],
    // Keep Turbopack's dev memory low (replaces turbopackMemoryLimit, removed in Next 16.3)
    turbopackMemoryEviction: "full",
    // Enable memory optimizations if webpack is used
    webpackMemoryOptimizations: true,
  },
};

export default nextConfig;

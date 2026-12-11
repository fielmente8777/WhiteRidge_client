import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

// Files in /public are served as-is; cache them for a day and serve stale for a
// week while revalidating, so replaced images still show up within a day.
const publicAssetCache = {
  key: "Cache-Control",
  value: "public, max-age=86400, stale-while-revalidate=604800",
};

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,

  // Source maps would expose the full source and slow down deploys.
  productionBrowserSourceMaps: false,

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 2678400, // 31 days
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    // Required alongside dangerouslyAllowSVG so an SVG cannot run scripts.
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  experimental: {
    optimizePackageImports: ["react-icons", "swiper"],
    optimizeCss: true,
    scrollRestoration: true,
  },

  compiler: {
    removeConsole: isProd ? { exclude: ["error"] } : false,
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/images/:path*", headers: [publicAssetCache] },
      {
        source: "/:file(.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico))",
        headers: [publicAssetCache],
      },
    ];
  },
};

export default nextConfig;

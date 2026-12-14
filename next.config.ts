import type { NextConfig } from "next";

const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];
const securityHeaders = [...baseHeaders, { key: "X-Frame-Options", value: "SAMEORIGIN" }];
// /card is the twitter:player page, so X has to be allowed to frame it.
const cardHeaders = [
  ...baseHeaders,
  { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://x.com https://*.x.com https://twitter.com https://*.twitter.com" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  experimental: {
    // Inline the route's CSS into the HTML: no render-blocking stylesheet request.
    inlineCss: true,
    optimizePackageImports: ["lucide-react"],
  },
  async headers() {
    return [
      { source: "/((?!card$).*)", headers: securityHeaders },
      { source: "/card", headers: cardHeaders },

      {
        source: "/:path(llms.txt|llms-full.txt|resume.txt|Aaryan-Singh-Resume.pdf)",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" }],
      },

    ];
  },
  async redirects() {
    return [
      { source: "/train", destination: "/", permanent: true },
      // Pages that were removed. The essays the old desktop reader showed live at /blog.
      { source: "/play", destination: "/", permanent: true },
      { source: "/oracle", destination: "/", permanent: true },
      { source: "/xp", destination: "/", permanent: true },
      { source: "/xp/blog", destination: "/blog", permanent: true },
      { source: "/xp/blog/:slug", destination: "/blog/:slug", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/crawler-guide", destination: "/crawler-guide/index.html" },
      { source: "/youtube", destination: "https://clipdesk.whiteye.in/youtube" },
      { source: "/youtube/:path*", destination: "https://clipdesk.whiteye.in/youtube/:path*" },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const mainCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://content-api.darbujan.com https://i.ytimg.com",
  "font-src 'self' data:",
  `connect-src 'self' https://vitals.vercel-insights.com https://challenges.cloudflare.com${isDev ? " ws: wss:" : ""}`,
  "frame-src 'self' https://www.youtube-nocookie.com https://challenges.cloudflare.com https://sandbox.jetoai.cz",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

// Uživatelský/ukázkový HTML běží v sandboxu bez same-origin. Politika platí
// i při přímém otevření URL mimo iframe.
const appSandboxCsp = [
  "sandbox allow-scripts",
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "font-src data:",
  "media-src 'none'",
  "connect-src 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  "base-uri 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "redakce.sokujiciodhaleni.cz" },
      { protocol: "https", hostname: "content-api.darbujan.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Content-Security-Policy", value: mainCsp },
        ],
      },
      {
        source: "/apps/:path*",
        headers: [
          { key: "Content-Security-Policy", value: appSandboxCsp },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Cross-Origin-Resource-Policy", value: "same-site" },
        ],
      },
    ];
  },
};

export default nextConfig;

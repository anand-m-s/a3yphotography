// // next.config.ts
// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   images: {
//     domains: ["res.cloudinary.com"],
//   },
//   eslint: {
//     ignoreDuringBuilds: true,
//   },
//   typescript: {
//     ignoreBuildErrors: true, // <-- ignore TS errors during build
//   },
// };

// export default nextConfig;


// next.config.ts
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// What the pages may load. Next.js puts small inline scripts in pages that are built
// in advance, so those have to stay allowed; everything else is limited to known hosts.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Cloudflare: the spam check of the review form. The development server needs the last two.
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "frame-src https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://res.cloudinary.com",
  "font-src 'self'",
  `connect-src 'self' https://api.cloudinary.com${isDev ? " ws:" : ""}`, // photo uploads
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "res.cloudinary.com",
    },
  ],
},
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;

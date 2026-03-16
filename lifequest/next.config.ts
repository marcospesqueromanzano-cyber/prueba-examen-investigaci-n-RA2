import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone mode bundles all server files for Electron packaging
  output: "standalone",

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
    // Allow unoptimized images in desktop mode (no external image server)
    unoptimized: process.env.DESKTOP_MODE === "true",
  },

  // Disable telemetry in desktop builds
  ...(process.env.DESKTOP_MODE === "true" && {
    experimental: { serverActions: { allowedOrigins: ["127.0.0.1:3579"] } },
  }),
};

export default nextConfig;

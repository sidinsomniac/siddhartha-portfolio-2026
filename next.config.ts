import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: Cloudflare Workers serves the files in out/.
  output: "export",
  // No image server in a static export; media is pre-sized at build (M4).
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;

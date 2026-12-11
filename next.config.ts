import type { NextConfig } from "next";

/**
 * All gallery photos were converted from PNG to WebP (~96% smaller).
 * Code — including the untouched hero — still requests /images/*.png,
 * so beforeFiles rewrites transparently serve the .webp files.
 */
const IMAGE_FILES = [
  "about-odisha",
  "about-tech",
  "card-collaboration",
  "card-experience",
  "card-innovation",
  "card-technology",
  "giet-campus",
  "hero-bg",
  "map-bg",
  "odisha-chilika",
  "odisha-coast",
  "odisha-jagannath",
  "odisha-konark",
  "odisha-lingaraj",
  "odisha-textile",
  "region-bhubaneswar",
  "region-campus",
  "region-coast",
  "region-puri",
];

const nextConfig: NextConfig = {
  output: "standalone",
  // Keep Next's module and tracing resolution inside this project. A parent
  // package-lock.json exists under C:\\Users\\91814 and otherwise causes a
  // second React installation to be selected during dev startup.
  turbopack: {
    root: process.cwd(),
  },
  outputFileTracingRoot: process.cwd(),
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async rewrites() {
    return {
      beforeFiles: IMAGE_FILES.map((name) => ({
        source: `/images/${name}.png`,
        destination: `/images/${name}.webp`,
      })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

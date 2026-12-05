import type { NextConfig } from "next";
const config: NextConfig = process.env.NOVA_STATIC_EXPORT === "1"
  ? { output: "export", images: { unoptimized: true }, trailingSlash: false }
  : process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {};
export default config;

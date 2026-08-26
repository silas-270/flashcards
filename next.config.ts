import type { NextConfig } from "next";

// Set BASE_PATH (e.g. '/gop-flashcards') if deploying to https://<user>.github.io/<repo-name>
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || process.env.BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  distDir: "docs",
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;

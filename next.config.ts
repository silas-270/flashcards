import type { NextConfig } from "next";

// Default to /flashcards for GitHub Pages (https://silas-270.github.io/flashcards)
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? process.env.BASE_PATH ?? "/flashcards";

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

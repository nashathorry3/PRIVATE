import type { NextConfig } from "next";

// STATIC_EXPORT=1 npm run build  →  fully static site in ./out (no server needed)
const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.STATIC_EXPORT ? { output: "export" as const, trailingSlash: true } : {}),
};

export default nextConfig;

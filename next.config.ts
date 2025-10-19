import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Força o root do Turbopack para esta pasta, evitando warnings de lockfiles externos
    root: __dirname,
  },
};

export default nextConfig;

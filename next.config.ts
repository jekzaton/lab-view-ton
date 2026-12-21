// next.config.ts
import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/lab-view-yth";

const nextConfig: NextConfig = {
  devIndicators: false,
  basePath,
  output: "standalone",
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/",
        destination: basePath,
        permanent: false,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;

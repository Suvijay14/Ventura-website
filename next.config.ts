import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/news/high-risk-august-2026",
        destination: "/news/high-risk-december-2027",
        permanent: true,
      },
    ];
  },
  experimental: {
    serverActions: {
      /** Strategy Intel uploads up to 10MB before server-side text extraction */
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;

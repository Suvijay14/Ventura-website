import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Read from disk at run time, so it has to be packed with the route that serves it. */
  outputFileTracingIncludes: {
    "/admin/files/**": ["./lib/admin/files.enc"],
    "/admin/assistant": ["./lib/assistant/knowledge.enc", "./kb/*.md"],
    "/api/admin/chat": ["./lib/assistant/knowledge.enc", "./kb/*.md"],
  },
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

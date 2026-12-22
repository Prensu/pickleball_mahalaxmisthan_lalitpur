import type { NextConfig } from "next";

const apiUrl = process.env.API_URL || "http://localhost:8000";

const config: NextConfig = {
  experimental: { useTypeScriptCli: false },
  // The browser calls /api/... on this site, and Next.js forwards it to FastAPI.
  // One origin means no CORS setup, and the admin login cookie just works.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiUrl}/api/v1/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default config;

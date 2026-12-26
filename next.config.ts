import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep trailing slashes intact so proxy rewrites like /api/jobs/ reach the
  // backend without Next.js redirecting them to /api/jobs first.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*/",
        destination: "https://anywork.onrender.com/api/:path*/",
      },
      {
        source: "/api/:path*",
        destination: "https://anywork.onrender.com/api/:path*",
      },
    ];
  },
};

export default nextConfig;

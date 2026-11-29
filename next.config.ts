import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained experiments live in /public as single HTML files; give them clean URLs.
  async rewrites() {
    return [{ source: "/who-presses-next", destination: "/who-presses-next.html" }];
  },
};

export default nextConfig;

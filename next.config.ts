import type { NextConfig } from "next";

// Origin of the deployed nus-agent (eve) service. The browser never talks to
// this directly: requests go to same-origin /eve/v1/* and Next.js proxies them
// here via the rewrite below. This keeps useEveAgent same-origin (no CORS, no
// client-exposed agent URL) while the two stay separate Vercel projects.
const AGENT_ORIGIN = process.env.AGENT_ORIGIN ?? "https://nus-agent.vercel.app";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/eve/:path*",
        destination: `${AGENT_ORIGIN}/eve/:path*`,
      },
    ];
  },
};

export default nextConfig;

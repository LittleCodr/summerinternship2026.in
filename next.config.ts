import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // prefetchInlining bundles link-prefetch data into 3 files a page, not 8. Without it the Cloudflare build
  // runs out of memory writing its log, and the site gets close to the limit of 20,000 files.
  // viewTransition lets a card's flake grow into the listing page's flake. Browsers without support just navigate.
  experimental: { viewTransition: true, prefetchInlining: true },
};

export default nextConfig;

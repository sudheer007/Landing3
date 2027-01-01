import type { NextConfig } from "next";

/*
 * graycommit.com sells one product, Graycommit Go. Pages about earlier
 * products or the old sales business (and their unverified claims) are
 * redirected home. They are temporary redirects, so they are easy to undo;
 * the page source is kept until the Chairman decides to delete it.
 */
const RETIRED_PAGES = [
  "/about",
  "/products",
  "/products/:path*",
  "/careers",
  "/changelog",
  "/blog",
  "/blog/:path*",
  "/security",
];

const nextConfig: NextConfig = {
  // The homepage is "Your own quant firm", a plain static page in public/firm.
  // The homepage before it, the living world demo, is kept in public/world and is not shown.
  // There is no src/app/page.tsx: the page about the app itself is /product.
  async rewrites() {
    return [{ source: "/", destination: "/firm/index.html" }];
  },
  async redirects() {
    return [...RETIRED_PAGES, "/world", "/world/index.html", "/firm"].map((source) => ({ source, destination: "/", permanent: false }));
  },
};

export default nextConfig;

import type { NextConfig } from "next";

/*
 * Old pages about earlier products are redirected home. The B2B sales
 * business is gone and its source is deleted; the source of the others
 * (form-filling agent, DeepSearch, security) is still in the repo. All are
 * temporary redirects, so they are easy to undo.
 */
const RETIRED_PAGES = [
  "/about",
  "/products/deepsearch",
  "/products/form-filling-agent/:path*",
  "/careers",
  "/changelog",
  "/blog",
  "/blog/:path*",
  "/security",
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...RETIRED_PAGES.map((source) => ({ source, destination: "/", permanent: false })),
      // Neither has its own index page; both are sections of the homepage.
      { source: "/products", destination: "/#products", permanent: false },
      { source: "/playbooks", destination: "/#playbooks", permanent: false },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shared package ships TS source; Next must compile it.
  transpilePackages: ["@haema/shared"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

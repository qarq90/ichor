import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // `?raw` SVGs load as their markup, for <Illustration> to draw inline.
      "*.svg": { condition: { query: "?raw" }, type: "text" },
    },
  },
};

export default nextConfig;

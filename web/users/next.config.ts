import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @haema/shared ships TypeScript source, so Next compiles it with the app.
  transpilePackages: ["@haema/shared"],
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

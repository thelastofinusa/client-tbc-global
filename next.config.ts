import type { NextConfig } from "next";
import { withKeltra } from "keltra/next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  experimental: { typedEnv: true },
  // Product images uploaded from the admin editor are served by ImageKit.
  images: { remotePatterns: [new URL("https://ik.imagekit.io/**")] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withKeltra(nextConfig);

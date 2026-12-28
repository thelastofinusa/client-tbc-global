import { withKeltra } from "keltra/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  experimental: { typedEnv: true },
  // Product images uploaded from the admin editor are served by ImageKit.
  images: {
    remotePatterns: [
      new URL("https://ik.imagekit.io/**"),
      { hostname: "cdn.sanity.io" },
    ],
    qualities: [100, 75],
  },
  allowedDevOrigins: [
    process.env.NODE_ENV === "development" ? "192.168.18.*" : "",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/release.json",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default withKeltra(nextConfig);

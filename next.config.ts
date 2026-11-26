import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Front-end only: build to static files in `out/`.
  output: "export",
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

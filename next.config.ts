import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Images are served straight from their CDNs (Sanity, Unsplash, YouTube)
    // with on-the-fly resizing, so the Hostinger server does no image work.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // 60: hero slides (under gradients and grain, the difference is invisible),
    // 85: full-screen lightbox images.
    qualities: [60, 75, 85],
  },
  experimental: {
    // Tailwind's CSS is ~12 KB: shipping it inside the HTML removes a
    // render-blocking request, which matters most on a first visit over 4G.
    inlineCss: true,
  },
  async redirects() {
    return [{ source: "/", destination: "/vi", permanent: false }];
  },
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

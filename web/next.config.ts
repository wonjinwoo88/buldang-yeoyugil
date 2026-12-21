import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* 개발 중 왼쪽 아래 "N" 표시가 긴급 안내 문구를 가려서 끔(배포 화면에는 원래 없음) */
  devIndicators: false,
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

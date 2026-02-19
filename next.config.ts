import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/[lang]/blog/[slug]": ["./content/**/*"],
  },
};

export default nextConfig;

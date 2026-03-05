import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/[locale]/blog/[slug]": ["./blog/**/*"],
  },
};

export default withIntlayer(nextConfig);

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Do not advertise the framework to scanners.
  poweredByHeader: false,
};

export default nextConfig;

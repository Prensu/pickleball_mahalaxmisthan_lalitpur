import type { NextConfig } from "next";

const config: NextConfig = {
  experimental: { useTypeScriptCli: false },
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default config;

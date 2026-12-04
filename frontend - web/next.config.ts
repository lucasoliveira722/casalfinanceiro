import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site 100% estático (pasta out/), servido pelo Caddy no mini-PC.
  output: "export",
  // Gera /add/index.html em vez de /add.html — mais simples de servir.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

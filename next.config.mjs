/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  // Pin the tracing root to this project (a stray lockfile in the home dir
  // otherwise makes Next guess the wrong workspace root).
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;

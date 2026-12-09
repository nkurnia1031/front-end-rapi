/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: 'security',
    // Node 24 may disable workerThreads and fall back to blocked loopback child processes.
    turbopackPluginRuntimeStrategy: 'forceWorkerThreads',
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig

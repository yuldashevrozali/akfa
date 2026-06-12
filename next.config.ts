import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose', 'bcryptjs', 'telegram'],
  images: {
    remotePatterns: [],
  },
}

export default nextConfig

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Enable React 19 features
    reactCompiler: false,
  },
  
  // Enable TypeScript strict mode
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // Enable ESLint during builds
  eslint: {
    ignoreDuringBuilds: false,
  },
  
  // Rewrites for API proxy to backend
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.BACKEND_URL || 'http://localhost:8000'}/:path*`,
      },
    ];
  },
  
  // Environment variables available to the client
  env: {
    DEPLOYMENT_TYPE: process.env.DEPLOYMENT_TYPE || 'local',
    BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:8000',
    AGENT_ENGINE_URL: process.env.AGENT_ENGINE_URL || '',
    CLOUD_RUN_URL: process.env.CLOUD_RUN_URL || '',
  },
  
  // Headers for CORS and security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
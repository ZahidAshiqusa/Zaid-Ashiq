import type { NextConfig } from 'next';

export default function nextConfig(phase: string): NextConfig {
  const isDevServer = phase === 'phase-development-server';

  return {
    distDir: isDevServer ? '.data/next-dev' : '.next',
    reactStrictMode: true,
    devIndicators: false,
    serverExternalPackages: ['@resvg/resvg-js'],
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**',
        },
        {
          protocol: 'https',
          hostname: 'i.ytimg.com',
          port: '',
          pathname: '/**',
        },
        {
          protocol: 'https',
          hostname: 'img.youtube.com',
          port: '',
          pathname: '/**',
        },
        {
          protocol: 'https',
          hostname: 'i.vimeocdn.com',
          port: '',
          pathname: '/**',
        },
      ],
    },
    output: 'standalone',
    transpilePackages: ['motion'],
    webpack: (config, { dev }) => {
      if (dev) {
        config.cache = false;
        if (process.env.DISABLE_HMR === 'true') {
          config.watchOptions = {
            ignored: /.*/,
          };
        }
      }
      return config;
    },
  };
}

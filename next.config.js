/** @type {import('next').NextConfig} */

const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');
const path = require('path');
const { basePath, redirects } = require('./utils/static-config.cjs');

const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath,
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    cpus: 2,
  },
  webpack(config, { dev, isServer }) {
    if (dev && !isServer && process.env.MOVAPP_COVERAGE === '1') {
      config.module.rules.push({
        test: /\.tsx?$/,
        include: ['components', 'data', 'pages', 'utils'].map((directory) => path.join(__dirname, directory)),
        enforce: 'post',
        use: path.join(__dirname, 'cypress', 'instrument.cjs'),
      });
    }
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    config.module.rules.push({
      test: /\.(mp3)$/,
      use: {
        loader: 'file-loader',
        options: {
          publicPath: `${basePath}/_next/static/sounds/`,
          outputPath: 'static/sounds/',
          name: '[hash].[ext]',
          esModule: false,
        },
      },
    });
    return config;
  },
};

module.exports = (phase) => {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      ...nextConfig,
      output: undefined,
      images: { domains: ['data.movapp.eu'] },
      async redirects() {
        return [
          ...Object.entries(redirects).map(([source, destination]) => ({
            source,
            destination,
            permanent: source !== '/cs/newsletter',
          })),
          { source: '/ua/:path*', destination: '/uk/:path*', permanent: true },
          { source: '/movapp-cover.jpg', destination: '/icons/movapp-cover.jpg', permanent: true },
          { source: '/omalovanky.pdf', destination: '/kids/omalovanky.pdf', permanent: true },
        ];
      },
    };
  }
  return nextConfig;
};

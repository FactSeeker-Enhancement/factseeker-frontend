import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    domains: ['yt3.ggpht.com', 'i.ytimg.com', 'img.youtube.com'],
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  },
  // 소셜 로그인 실패: Spring이 /oauth2/error?error=… 로 보낸다. 따로 화면을 두지 않고 로그인 화면에서 알린다.
  async redirects() {
    return [{ source: '/oauth2/error', destination: '/login?socialError=1', permanent: false }];
  },
};

export default nextConfig;

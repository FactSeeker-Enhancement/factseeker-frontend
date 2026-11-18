import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // SVG를 React 컴포넌트로 불러옴(로고·별 장식). Next 16은 빌드 기본이 Turbopack이라 webpack 대신 여기서 지정한다.
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  // 소셜 로그인 실패: Spring이 /oauth2/error?error=… 로 보낸다. 따로 화면을 두지 않고 로그인 화면에서 알린다.
  async redirects() {
    return [{ source: '/oauth2/error', destination: '/login?socialError=1', permanent: false }];
  },
};

export default nextConfig;

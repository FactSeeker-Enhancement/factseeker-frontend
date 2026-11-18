/**
 * API 서버 주소. Vercel 프록시를 거치지 않고 브라우저가 바로 부른다
 * (Vercel 프록시 30초 제한과 요청 한도를 피하려고, 모듈 뷰 FE2 apiClient).
 * 배포할 때 NEXT_PUBLIC_API_BASE_URL에 API 도메인을 넣는다. 없으면 로컬 Spring.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080'
).replace(/\/+$/, '');

/** 소셜 로그인 시작 주소 (Spring OAuth2). */
export const socialLoginUrl = (provider: 'naver' | 'kakao') =>
  `${API_BASE_URL}/oauth2/authorization/${provider}`;

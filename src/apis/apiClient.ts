'use client';

import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  getTokenType,
  setTokens,
} from '@/lib/auth/tokens';
import { API_BASE_URL } from '@/lib/apiBase';

const PATH = {
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',
} as const;

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
} as const;

const EXEMPT_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/social/verify',
  '/social/complete',
];

/** 동시에 여러 refresh 요청을 막기 위한 플래그 */
let refreshInFlight: Promise<string> | null = null;

/**
 * Refresh Token으로 새로운 Access Token 발급
 */
async function requestRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('Missing refresh token');

  const res = await apiClient.post(
    PATH.REFRESH,
    { refreshToken },
    { headers: JSON_HEADERS, withCredentials: true },
  );

  const body = res.data ?? {};
  const access = body.accessToken ?? body.data?.accessToken;
  const refresh = body.refreshToken ?? body.data?.refreshToken;
  const type = body.tokenType ?? body.data?.tokenType ?? 'Bearer';

  if (!access) throw new Error('No access token in refresh response');

  // 서버가 새 refresh 토큰을 주면 그것으로 바꾼다 (예전 코드는 버려서 두 번째 갱신이 실패할 수 있었음)
  setTokens(access, refresh, type);
  return access;
}

/**
 * Axios 인스턴스
 * - API 도메인을 바로 부른다 (Vercel 프록시를 거치지 않음, lib/apiBase.ts)
 */
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: JSON_HEADERS,
  withCredentials: true,
});

/**
 * 요청 인터셉터
 * - Access Token을 Authorization 헤더에 자동 추가
 */
apiClient.interceptors.request.use((config) => {
  // 공개 상태 조회는 로그인과 무관하다. 만료된 토큰을 붙여 401 → 로그인 화면으로 튕기지 않게 뺀다.
  if ((config.url ?? '').startsWith('/public/')) return config;
  const token = getAccessToken();
  const type = getTokenType();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `${type} ${token}`;
  }
  return config;
});

/** Axios 요청 구성 확장 (재시도 플래그) */
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/**
 * 응답 인터셉터
 * - 401 발생 시 Refresh Token으로 Access Token 재발급 후 재시도
 * - Refresh 실패 시 토큰 삭제 및 로그인 페이지로 이동
 */
apiClient.interceptors.response.use(
  (res) => res,
  async (err: AxiosError) => {
    const status = err.response?.status;
    const cfg = err.config as CustomAxiosRequestConfig;

    if (!cfg || status !== 401) return Promise.reject(err);

    const url = cfg.url ?? '';

    //  자동 리프레시/리다이렉트 예외 처리
    if (EXEMPT_PATHS.some((p) => url.includes(p))) {
      return Promise.reject(err);
    }

    if (!cfg._retry) {
      cfg._retry = true;

      try {
        if (!refreshInFlight) {
          refreshInFlight = requestRefresh().finally(() => {
            refreshInFlight = null;
          });
        }
        const newAccess = await refreshInFlight;

        cfg.headers = cfg.headers ?? {};
        (cfg.headers as Record<string, string>).Authorization = `${getTokenType()} ${newAccess}`;

        return apiClient(cfg);
      } catch (e) {
        clearTokens();
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          // 컴포넌트 밖(axios 인터셉터)이라 router를 쓸 수 없고, 상태를 비우려고 전체를 다시 불러온다
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/login';
        }
        return Promise.reject(e);
      }
    }

    return Promise.reject(err);
  },
);

export default apiClient;

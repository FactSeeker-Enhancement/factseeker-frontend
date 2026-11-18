import apiClient from '@/apis/apiClient';
import { setTokens } from '@/lib/auth/tokens';
import type { ApiWrap } from '@/types/api';
import type { MeResponse } from '@/types/auth';

interface TokenBody {
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
}

/** 로그인: POST /api/auth/login. 성공하면 토큰을 저장한다. 토큰 갱신(refresh)은 apiClient가 401에서 한다. */
export async function login(loginId: string, password: string): Promise<void> {
  const res = await apiClient.post<ApiWrap<TokenBody>>('/auth/login', { loginId, password });
  const t = res.data?.data;
  if (!res.data?.success || !t?.accessToken) {
    throw new Error(res.data?.message ?? '로그인에 실패했습니다.');
  }
  setTokens(t.accessToken, t.refreshToken, t.tokenType ?? 'Bearer');
}

/** 로그아웃: POST /api/auth/logout (서버에서 토큰 무효화). */
export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout', {});
}

/** 내 정보: GET /api/auth/me */
export async function me(signal?: AbortSignal): Promise<MeResponse> {
  const res = await apiClient.get<ApiWrap<MeResponse>>('/auth/me', { signal });
  if (!res.data?.data) throw new Error(res.data?.message ?? '사용자 정보를 받지 못했습니다.');
  return res.data.data;
}

export interface SocialUserInfo {
  email?: string;
  name?: string;
  provider?: string;
}

/** 소셜 가입용 임시 토큰 확인: GET /api/auth/social/verify */
export async function verifySocial(token: string): Promise<SocialUserInfo> {
  const res = await apiClient.get<ApiWrap<SocialUserInfo>>('/auth/social/verify', {
    params: { token },
  });
  if (!res.data?.success || !res.data.data) {
    throw new Error(res.data?.message ?? '소셜 로그인 정보를 확인하지 못했습니다.');
  }
  return res.data.data;
}

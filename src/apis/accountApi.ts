import apiClient from '@/apis/apiClient';
import { setTokens } from '@/lib/auth/tokens';
import type { ApiWrap } from '@/types/api';

/**
 * 가입·계정 API (Spring AccountController).
 * 이 API들은 실패도 200 + success:false로 돌려주는 것이 많아, success를 확인해 오류로 바꾼다.
 */
function ok<T>(body: ApiWrap<T> | undefined, fallback: string): ApiWrap<T> {
  if (!body?.success) throw new Error(body?.message ?? fallback);
  return body;
}

export interface RegisterRequest {
  loginId: string;
  password: string;
  fullname: string;
  gender: string;
  ageRange: string;
  phone: string;
  email: string;
}

/** 일반 회원가입: POST /api/auth/register */
export async function register(payload: RegisterRequest): Promise<string> {
  const res = await apiClient.post<ApiWrap>('/auth/register', payload);
  return ok(res.data, '회원가입에 실패했습니다.').message ?? '회원가입이 완료되었습니다.';
}

/** 아이디 사용 가능 여부: GET /api/check/loginId → data가 true면 사용 가능 */
export async function checkLoginId(loginId: string): Promise<ApiWrap<boolean>> {
  const res = await apiClient.get<ApiWrap<boolean>>('/check/loginId', { params: { loginId } });
  return res.data;
}

/** 이메일 사용 가능 여부: GET /api/check/email → data가 true면 사용 가능 */
export async function checkEmail(email: string): Promise<ApiWrap<boolean>> {
  const res = await apiClient.get<ApiWrap<boolean>>('/check/email', { params: { email } });
  return res.data;
}

/** 비밀번호 재설정 인증번호 보내기: POST /api/auth/send-verification-code */
export async function sendCode(loginId: string, email: string): Promise<string> {
  const res = await apiClient.post<ApiWrap>('/auth/send-verification-code', { loginId, email });
  return ok(res.data, '인증번호를 보내지 못했습니다.').message ?? '인증번호를 보냈습니다.';
}

/** 인증번호 확인: POST /api/auth/verify-code → 비밀번호 재설정용 임시 토큰 */
export async function verifyCode(email: string, code: string): Promise<string> {
  const res = await apiClient.post<ApiWrap<{ tempToken?: string }>>('/auth/verify-code', {
    email,
    code,
  });
  const tempToken = ok(res.data, '인증번호가 맞지 않습니다.').data?.tempToken;
  if (!tempToken) throw new Error('인증 토큰을 받지 못했습니다.');
  return tempToken;
}

/** 새 비밀번호 설정: POST /api/auth/reset-password */
export async function resetPassword(
  tempToken: string,
  loginId: string,
  newPassword: string,
): Promise<string> {
  const res = await apiClient.post<ApiWrap>('/auth/reset-password', {
    tempToken,
    loginId,
    newPassword,
  });
  return ok(res.data, '비밀번호를 바꾸지 못했습니다.').message ?? '비밀번호를 바꿨습니다.';
}

/** 아이디 찾기: POST /api/auth/find-id → 가린 아이디 */
export async function findId(email: string): Promise<string> {
  const res = await apiClient.post<
    ApiWrap<{ loginId?: string; success?: boolean; message?: string }>
  >('/auth/find-id', { email });
  const d = ok(res.data, '아이디를 찾지 못했습니다.').data;
  if (!d?.success || !d.loginId) throw new Error(d?.message ?? '아이디를 찾지 못했습니다.');
  return d.loginId;
}

export interface CompleteSocialRequest {
  tempToken: string;
  fullname: string;
  gender: string;
  ageRange: string;
  phone: string;
  email: string;
}

/** 소셜 가입 마무리: POST /api/social/complete. 성공하면 토큰을 저장한다. */
export async function completeSocial(payload: CompleteSocialRequest): Promise<void> {
  const res = await apiClient.post<
    ApiWrap<{ accessToken?: string; refreshToken?: string; tokenType?: string }>
  >('/social/complete', payload);
  const t = ok(res.data, '소셜 회원가입에 실패했습니다.').data;
  if (!t?.accessToken) throw new Error('토큰을 받지 못했습니다.');
  setTokens(t.accessToken, t.refreshToken, t.tokenType ?? 'Bearer');
}

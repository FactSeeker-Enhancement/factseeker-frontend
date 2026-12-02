import apiClient from '@/apis/apiClient';
import type { ApiWrap } from '@/types/api';
import type { JobStatusView, JobTicket } from '@/types/analysis';
import { rememberAnalysisStart } from '@/lib/analysisTiming';

/** 분석 접수: POST /api/analysis → 202. 같은 콘텐츠가 이미 접수돼 있으면 그 작업의 토큰이 온다. */
export async function submit(url: string): Promise<JobTicket> {
  const startedAt = performance.now();
  const res = await apiClient.post<ApiWrap<JobTicket>>('/analysis', { url }, { timeout: 10_000 });
  const ticket = res.data?.data;
  if (!ticket?.token) throw new Error(res.data?.message ?? '접수 응답에 토큰이 없습니다.');
  if (ticket.created) rememberAnalysisStart(ticket.token, startedAt);
  return ticket;
}

export async function reportFirstDisplay(token: string, elapsedMillis: number): Promise<void> {
  await apiClient.post(
    `/public/${encodeURIComponent(token)}/first-display`,
    { elapsedMillis },
    { timeout: 5000 },
  );
}

/**
 * 공개 상태 조회: GET /api/public/{token}/status (로그인 불필요).
 * stale: Nginx가 서버 대신 이전 캐시로 답했는지(X-Cache: STALE). 서버가 잠시 멈췄거나 복구 중이라는 뜻이다.
 */
export async function status(
  token: string,
  signal?: AbortSignal,
): Promise<{ view: JobStatusView; stale: boolean }> {
  const res = await apiClient.get<ApiWrap<JobStatusView>>(
    `/public/${encodeURIComponent(token)}/status`,
    { signal, timeout: 10_000 },
  );
  const view = res.data?.data;
  if (!view) throw new Error(res.data?.message ?? '상태 응답이 비어 있습니다.');
  return { view, stale: String(res.headers?.['x-cache'] ?? '').toUpperCase() === 'STALE' };
}

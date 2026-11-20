import axios from 'axios';
import { API_BASE_URL } from '@/lib/apiBase';
import type { ResultDocument } from '@/types/analysis';

/** CDN 주소는 그대로, CDN에 올리기 전의 대체 경로(/api/public/...)는 API 서버 주소를 붙인다. */
export function absoluteResultUrl(resultUrl: string): string {
  return /^https?:\/\//.test(resultUrl) ? resultUrl : `${API_BASE_URL}${resultUrl}`;
}

/**
 * 완료 결과 파일 받기 (CDN 또는 API 서버의 대체 경로, 버전 주소라 오래 캐시됨).
 * 인증 헤더를 붙이지 않으려고 apiClient를 쓰지 않는다(공개 파일, 캐시 공유).
 */
export async function fetchResult(
  resultUrl: string,
  signal?: AbortSignal,
): Promise<ResultDocument> {
  const res = await axios.get<ResultDocument>(absoluteResultUrl(resultUrl), {
    signal,
    timeout: 15_000,
  });
  return res.data;
}

import axios from 'axios';
import type { ResultDocument } from '@/types/analysis';

/**
 * 완료 결과 파일 받기 (CDN, 버전 주소라 오래 캐시됨). 인증 헤더를 붙이지 않으려고 apiClient를 쓰지 않는다.
 * 결과 게시는 6번 단계(Q3)에서 붙는다. 그 전에는 resultUrl이 비어 있어 부르지 않는다.
 */
export async function fetchResult(
  resultUrl: string,
  signal?: AbortSignal,
): Promise<ResultDocument> {
  const res = await axios.get<ResultDocument>(resultUrl, { signal, timeout: 15_000 });
  return res.data;
}

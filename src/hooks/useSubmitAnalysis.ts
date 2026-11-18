'use client';

import { useCallback, useState } from 'react';
import axios from 'axios';
import { submit as submitApi } from '@/apis/analysisApi';
import type { JobTicket } from '@/types/analysis';

const MAX_RETRIES = 5;
const BASE_DELAY_MS = 500;

/** 502·503·응답 없음(연결 오류·시간 초과)만 다시 보낸다. 서버 장애 전환 중의 요청 유실을 막기 위해 (Q5 ③). */
function isRetryable(e: unknown): boolean {
  if (!axios.isAxiosError(e)) return false;
  if (!e.response) return true;
  return e.response.status === 502 || e.response.status === 503;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 분석 접수. 같은 콘텐츠는 서버가 기존 작업으로 묶으므로(Q3 중복 병합) 다시 보내도 작업이 늘지 않는다.
 * 재시도 간격: 0.5초부터 두 배씩, 최대 5번.
 */
export function useSubmitAnalysis() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (url: string): Promise<JobTicket | null> => {
    setSubmitting(true);
    setError(null);
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          return await submitApi(url);
        } catch (e) {
          if (attempt >= MAX_RETRIES || !isRetryable(e)) throw e;
          await sleep(BASE_DELAY_MS * 2 ** attempt);
        }
      }
    } catch (e) {
      setError(messageOf(e));
      return null;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { submit, submitting, error };
}

function messageOf(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const m = (e.response?.data as { message?: string } | undefined)?.message;
    if (e.response?.status === 400)
      return m ?? '주소를 확인해 주세요. 유튜브 영상이나 뉴스 기사 주소만 분석할 수 있습니다.';
    if (!e.response) return '서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
    return m ?? '분석 요청에 실패했습니다.';
  }
  return e instanceof Error ? e.message : '분석 요청에 실패했습니다.';
}

'use client';

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { status as statusApi } from '@/apis/analysisApi';
import type { JobStatusView, Phase } from '@/types/analysis';

const INTERVAL_MS = 3000;
const DONE: Phase[] = ['COMPLETED', 'FAILED', 'FAILED_TODAY_LIMIT'];

export type PollError = 'NOT_FOUND' | 'NETWORK' | null;

/**
 * 공개 토큰으로 3초마다 상태를 받는다(Q3: 상태 반영 5초 = 폴링 3초 + Nginx 캐시 1초 + 여유).
 * COMPLETED·FAILED면 멈춘다. 일시적인 오류(서버 재시작·장애 전환)는 화면을 지우지 않고 계속 시도한다.
 */
export function useStatusPolling(token: string | null) {
  const [status, setStatus] = useState<JobStatusView | null>(null);
  const [error, setError] = useState<PollError>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setStatus(null);
    setError(null);
    if (!token) return;

    const ctrl = new AbortController();
    let stopped = false;

    const tick = async () => {
      try {
        const s = await statusApi(token, ctrl.signal);
        if (stopped) return;
        setStatus(s);
        setError(null);
        if (DONE.includes(s.phase)) return;
      } catch (e) {
        if (stopped || axios.isCancel(e)) return;
        const code = axios.isAxiosError(e) ? e.response?.status : undefined;
        if (code === 404 || code === 400) {
          setError('NOT_FOUND');
          return;
        }
        setError('NETWORK');
      }
      timer.current = setTimeout(tick, INTERVAL_MS);
    };

    tick();
    return () => {
      stopped = true;
      ctrl.abort();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [token]);

  return { status, error };
}

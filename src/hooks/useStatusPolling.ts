'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { status as statusApi } from '@/apis/analysisApi';
import type { JobStatusView, Phase } from '@/types/analysis';

const INTERVAL_MS = 3000;
const DONE: Phase[] = ['COMPLETED', 'FAILED', 'FAILED_TODAY_LIMIT'];

export type PollError = 'NOT_FOUND' | 'NETWORK' | null;

interface PollState {
  token: string | null;
  status: JobStatusView | null;
  error: PollError;
}

/**
 * 공개 토큰으로 3초마다 상태를 받는다(Q3: 상태 반영 5초 = 폴링 3초 + Nginx 캐시 1초 + 여유).
 * COMPLETED·FAILED면 멈춘다. 일시적인 오류(서버 재시작·장애 전환)는 화면을 지우지 않고 계속 시도한다.
 * 결과는 받은 토큰과 함께 저장해, 토큰이 바뀌면 이전 토큰의 결과는 보이지 않는다.
 */
export function useStatusPolling(token: string | null) {
  const [state, setState] = useState<PollState>({ token: null, status: null, error: null });

  useEffect(() => {
    if (!token) return;

    const ctrl = new AbortController();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tick = async () => {
      try {
        const s = await statusApi(token, ctrl.signal);
        if (stopped) return;
        setState({ token, status: s, error: null });
        if (DONE.includes(s.phase)) return;
      } catch (e) {
        if (stopped || axios.isCancel(e)) return;
        const code = axios.isAxiosError(e) ? e.response?.status : undefined;
        if (code === 404 || code === 400) {
          setState({ token, status: null, error: 'NOT_FOUND' });
          return;
        }
        setState((prev) => ({
          token,
          status: prev.token === token ? prev.status : null,
          error: 'NETWORK',
        }));
      }
      timer = setTimeout(tick, INTERVAL_MS);
    };

    tick();
    return () => {
      stopped = true;
      ctrl.abort();
      if (timer) clearTimeout(timer);
    };
  }, [token]);

  const current = state.token === token;
  return { status: current ? state.status : null, error: current ? state.error : null };
}

'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { status as statusApi } from '@/apis/analysisApi';
import type { JobStatusView, Phase } from '@/types/analysis';

/**
 * 확인 간격 2.5초. Nginx 상태 캐시는 초 단위로 만료돼 실제로 1~2초 유지되므로, 3초면 최악이 약 5초라
 * Q3 ③(5초)에 여유가 없다(3,000명 실측 최대 4.97초). 2.5초면 최악 약 4.5초(사용자 결정 2026-11-20).
 */
const INTERVAL_MS = 2500;
/** 새 상태를 못 받은 지 이만큼 지나면 "늦어지고 있어요" (확인 네 번을 놓침). */
export const SLOW_AFTER_MS = 10_000;
/**
 * 이만큼 지나면 "복구 중" = 진짜 장애. 감시기 장애 확정 약 30초 + 확정 뒤 60초 안 복구(Q5 ①)를 넘긴 것이라
 * 자동 복구로 끝나지 않은 장애로 본다.
 */
export const OUTAGE_AFTER_MS = 90_000;
const DONE: Phase[] = ['COMPLETED', 'FAILED', 'FAILED_TODAY_LIMIT'];

export type PollError = 'NOT_FOUND' | 'NETWORK' | null;
/** 새 상태가 늦어지는 정도: 없음 / 늦어짐(10초~) / 복구 중(90초~). */
export type Delay = 'none' | 'slow' | 'outage';

interface PollState {
  token: string | null;
  status: JobStatusView | null;
  error: PollError;
  delay: Delay;
}

export function delayFor(sinceFreshMs: number): Delay {
  if (sinceFreshMs >= OUTAGE_AFTER_MS) return 'outage';
  if (sinceFreshMs >= SLOW_AFTER_MS) return 'slow';
  return 'none';
}

/**
 * 공개 토큰으로 2.5초마다 상태를 받는다(Q3: 상태 반영 5초 = 폴링 2.5초 + Nginx 캐시 1~2초 + 여유).
 * 서버가 잠시 멈추면 Nginx가 이전 캐시(STALE)로 답하거나 요청이 실패한다. 마지막으로 새 상태를 받은 뒤
 * 10초가 지나면 "늦어짐", 90초가 지나면 "복구 중"을 알리고, 새 상태를 받으면 바로 지운다.
 * 간격은 요청 시작 사이로 잰다: 응답을 받은 뒤 2.5초를 기다리면 응답 시간이 간격에 더해져 상태 반영이 늦어진다.
 * COMPLETED·FAILED면 멈춘다. 일시적인 오류(서버 재시작·장애 전환)는 화면을 지우지 않고 계속 시도한다.
 * 결과는 받은 토큰과 함께 저장해, 토큰이 바뀌면 이전 토큰의 결과는 보이지 않는다.
 */
export function useStatusPolling(token: string | null) {
  const [state, setState] = useState<PollState>({
    token: null,
    status: null,
    error: null,
    delay: 'none',
  });

  useEffect(() => {
    if (!token) return;

    const ctrl = new AbortController();
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let lastFreshAt = Date.now();

    const tick = async () => {
      const startedAt = Date.now();
      try {
        const { view: s, stale } = await statusApi(token, ctrl.signal);
        if (stopped) return;
        if (!stale) lastFreshAt = Date.now();
        setState({ token, status: s, error: null, delay: delayFor(Date.now() - lastFreshAt) });
        if (DONE.includes(s.phase)) return; // 끝난 상태는 이전 캐시여도 바뀌지 않음
      } catch (e) {
        if (stopped || axios.isCancel(e)) return;
        const code = axios.isAxiosError(e) ? e.response?.status : undefined;
        if (code === 404 || code === 400) {
          setState({ token, status: null, error: 'NOT_FOUND', delay: 'none' });
          return;
        }
        const delay = delayFor(Date.now() - lastFreshAt);
        setState((prev) => ({
          token,
          status: prev.token === token ? prev.status : null,
          error: 'NETWORK',
          delay,
        }));
      }
      timer = setTimeout(tick, Math.max(0, INTERVAL_MS - (Date.now() - startedAt)));
    };

    tick();
    return () => {
      stopped = true;
      ctrl.abort();
      if (timer) clearTimeout(timer);
    };
  }, [token]);

  const current = state.token === token;
  return {
    status: current ? state.status : null,
    error: current ? state.error : null,
    delay: current ? state.delay : ('none' as Delay),
  };
}

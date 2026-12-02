'use client';

import { useEffect } from 'react';
import { reportFirstDisplay } from '@/apis/analysisApi';
import { firstDisplayMillis, forgetAnalysisStart } from '@/lib/analysisTiming';

/** Report after the verdict DOM has had a visible paint opportunity. */
export function useFirstVerdictMeasurement(token: string, hasVerdict: boolean) {
  useEffect(() => {
    if (!hasVerdict) return;
    let stopped = false;
    let firstFrame = 0;
    let secondFrame = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let sending = false;

    const send = async (elapsedMillis: number, attempts = 0) => {
      try {
        await reportFirstDisplay(token, elapsedMillis);
        forgetAnalysisStart(token);
      } catch {
        if (!stopped && attempts < 2) {
          // Retry the original paint measurement, never the later retry time.
          retry = setTimeout(() => void send(elapsedMillis, attempts + 1), 1000);
        }
      }
    };

    const measure = () => {
      if (document.visibilityState !== 'visible' || sending || stopped) return;
      sending = true;
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => {
          if (stopped || document.visibilityState !== 'visible') {
            sending = false;
            return;
          }
          const elapsedMillis = firstDisplayMillis(token);
          if (elapsedMillis !== null) void send(elapsedMillis);
        });
      });
    };

    measure();
    document.addEventListener('visibilitychange', measure);
    return () => {
      stopped = true;
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      if (retry) clearTimeout(retry);
      document.removeEventListener('visibilitychange', measure);
    };
  }, [token, hasVerdict]);
}

/** Same-tab monotonic timing. Shared/reused results never start a new sample. */
const key = (token: string) => `qas2:first-display:${token}`;

interface Timing {
  timeOrigin: number;
  startedAt: number;
  elapsedMillis?: number;
}

export function rememberAnalysisStart(token: string, startedAt: number): void {
  try {
    sessionStorage.setItem(
      key(token),
      JSON.stringify({ timeOrigin: performance.timeOrigin, startedAt }),
    );
  } catch {
    // Storage may be disabled. Measurement failure must not block analysis.
  }
}

export function firstDisplayMillis(token: string): number | null {
  try {
    const raw = sessionStorage.getItem(key(token));
    if (!raw) return null;
    const timing: Timing = JSON.parse(raw);
    // A full reload starts a different monotonic clock; do not guess an offset.
    if (timing.timeOrigin !== performance.timeOrigin || !Number.isFinite(timing.startedAt))
      return null;
    const elapsed = timing.elapsedMillis ?? Math.round(performance.now() - timing.startedAt);
    if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed > 86_400_000) return null;
    sessionStorage.setItem(key(token), JSON.stringify({ ...timing, elapsedMillis: elapsed }));
    return elapsed;
  } catch {
    return null;
  }
}

export function forgetAnalysisStart(token: string): void {
  try {
    sessionStorage.removeItem(key(token));
  } catch {
    // Optional telemetry only.
  }
}

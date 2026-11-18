import clsx from 'clsx';
import { VERDICT_COLOR, VERDICT_LABEL, VERDICT_ORDER } from '@/constants/verdict';
import type { VerdictType } from '@/types/analysis';

/** 영상·기사 전체를 점수 하나가 아니라 판정 분포로 요약한다 ("10개 중 일치 5, 불일치 2 …"). */
export default function VerdictSummary({
  distribution,
}: {
  distribution: Partial<Record<VerdictType, number>>;
}) {
  const total = VERDICT_ORDER.reduce((sum, v) => sum + (distribution[v] ?? 0), 0);
  if (total === 0) return null;
  const parts = VERDICT_ORDER.filter((v) => (distribution[v] ?? 0) > 0);

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
      <h2 className="text-black-normal mb-3 text-base font-bold md:text-xl">
        주장 {total}개 판정 요약
      </h2>
      <ul className="flex flex-wrap gap-2">
        {parts.map((v) => (
          <li
            key={v}
            className={clsx(
              'rounded-full px-3 py-1 text-xs font-semibold md:text-sm',
              VERDICT_COLOR[v],
            )}
          >
            {VERDICT_LABEL[v]} {distribution[v]}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 결과 파일에 분포가 없을 때 주장 목록에서 센다. */
export function countVerdicts(verdicts: string[]): Partial<Record<VerdictType, number>> {
  const out: Partial<Record<VerdictType, number>> = {};
  for (const v of verdicts) {
    if ((VERDICT_ORDER as string[]).includes(v)) {
      const k = v as VerdictType;
      out[k] = (out[k] ?? 0) + 1;
    }
  }
  return out;
}

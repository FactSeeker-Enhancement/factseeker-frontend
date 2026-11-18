import clsx from 'clsx';
import { VERDICT_ACCENT, VERDICT_LABEL, VERDICT_ORDER } from '@/constants/verdict';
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
    <section className="rounded-2xl bg-white p-5 shadow-sm md:p-6">
      <h2 className="text-black-normal text-base font-bold md:text-lg">
        주장 <span className="text-primary-normal">{total}개</span> 판정 요약
      </h2>
      {/* 분포 막대: 판정마다 개수만큼 너비. 글자로도 같은 내용을 아래에 적는다. */}
      <div className="mt-4 flex h-3 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {parts.map((v) => (
          <span
            key={v}
            className={clsx('h-full', VERDICT_ACCENT[v])}
            style={{ width: `${((distribution[v] ?? 0) / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {parts.map((v) => (
          <li key={v} className="text-black-normal flex items-center gap-2 text-xs md:text-sm">
            <span className={clsx('h-2.5 w-2.5 rounded-full', VERDICT_ACCENT[v])} />
            {VERDICT_LABEL[v]}
            <span className="font-bold tabular-nums">{distribution[v]}</span>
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

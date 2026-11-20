import clsx from 'clsx';
import { HiChevronDown } from 'react-icons/hi2';
import EvidenceList from '@/components/report/EvidenceList';
import { certaintyLabel, verdictAccent, verdictColor, verdictLabel } from '@/constants/verdict';
import type { ClaimView } from '@/types/analysis';

/** 주장 하나의 판정. 판정 + 확실성(높음·보통·낮음)만 보이고 숫자 %는 쓰지 않는다. */
export default function ClaimVerdictCard({
  claim,
  open,
  onToggle,
}: {
  claim: ClaimView;
  open: boolean;
  onToggle: () => void;
}) {
  const certainty = certaintyLabel(claim.certainty);
  const text = claim.payload?.claim ?? claim.claimKey;
  const evidences = claim.payload?.evidences ?? [];

  return (
    <article className="relative overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
      {/* 왼쪽 색 띠: 판정 색 */}
      <span className={clsx('absolute inset-y-0 left-0 w-1.5', verdictAccent(claim.verdict))} />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-start gap-3 p-4 pl-6 text-left md:p-5 md:pl-7"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex flex-wrap items-center gap-2">
            <span
              className={clsx(
                'rounded-full px-2.5 py-0.5 text-xs font-bold md:text-sm',
                verdictColor(claim.verdict),
              )}
            >
              {verdictLabel(claim.verdict)}
            </span>
            {certainty && <span className="text-gray-strong text-xs">{certainty}</span>}
          </span>
          <span className="text-black-normal text-sm leading-relaxed font-semibold md:text-base">
            {text}
          </span>
        </span>
        <HiChevronDown
          className={clsx(
            'text-gray-strong mt-1 shrink-0 transition-transform',
            open && 'rotate-180',
          )}
          size={20}
          aria-hidden
        />
      </button>

      {open && (
        <div className="border-gray-light mx-4 flex flex-col gap-3 border-t pt-4 pb-5 pl-2 md:mx-5 md:pl-2">
          {claim.payload?.explanation && (
            <p className="text-black-normal text-sm leading-relaxed">{claim.payload.explanation}</p>
          )}
          {claim.evidencePending ? (
            <p className="text-gray-strong text-xs md:text-sm">근거는 분석이 끝나면 보입니다.</p>
          ) : (
            <EvidenceList evidences={evidences} />
          )}
        </div>
      )}
    </article>
  );
}

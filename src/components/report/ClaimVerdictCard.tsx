import clsx from 'clsx';
import EvidenceList from '@/components/report/EvidenceList';
import { certaintyLabel, verdictColor, verdictLabel } from '@/constants/verdict';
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
    <article className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-col items-start gap-2 text-left"
      >
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={clsx(
              'rounded-full px-3 py-1 text-xs font-bold md:text-sm',
              verdictColor(claim.verdict),
            )}
          >
            {verdictLabel(claim.verdict)}
          </span>
          {certainty && <span className="text-gray-strong text-xs md:text-sm">{certainty}</span>}
        </span>
        <span className="text-black-normal text-sm font-semibold md:text-base">{text}</span>
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-3">
          {claim.payload?.explanation && (
            <p className="text-black-normal text-xs md:text-sm">{claim.payload.explanation}</p>
          )}
          <EvidenceList evidences={evidences} />
        </div>
      )}
    </article>
  );
}

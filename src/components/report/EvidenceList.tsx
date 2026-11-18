import { GRADE_LABEL } from '@/constants/verdict';
import type { EvidenceView } from '@/types/analysis';

/** 근거 목록. 출처 등급(①~③)을 함께 보여 준다. */
export default function EvidenceList({ evidences }: { evidences: EvidenceView[] }) {
  if (evidences.length === 0) {
    return <p className="text-gray-strong text-xs md:text-sm">표시할 근거가 없습니다.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {evidences.map((ev, i) => (
        <li key={`${ev.url}-${i}`} className="bg-gray-light rounded-xl p-3 text-xs md:text-sm">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-primary-normal font-semibold">
              {GRADE_LABEL[ev.grade] ?? `등급 ${ev.grade}`}
            </span>
            {ev.publisher && <span className="text-gray-strong">{ev.publisher}</span>}
          </div>
          {ev.quote && <blockquote className="text-black-normal mb-1">“{ev.quote}”</blockquote>}
          <a
            href={ev.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-strong break-all underline"
          >
            {ev.title || ev.url}
          </a>
        </li>
      ))}
    </ul>
  );
}

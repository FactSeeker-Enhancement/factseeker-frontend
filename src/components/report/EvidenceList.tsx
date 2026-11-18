import clsx from 'clsx';
import { HiArrowTopRightOnSquare } from 'react-icons/hi2';
import { GRADE_LABEL } from '@/constants/verdict';
import type { EvidenceView } from '@/types/analysis';

const GRADE_STYLE: Record<number, string> = {
  1: 'bg-primary-normal text-white',
  2: 'bg-primary-light/40 text-primary-navy',
  3: 'bg-gray-normal text-black-normal',
};

/** 근거 목록. 출처 등급(①~③)을 함께 보여 준다. */
export default function EvidenceList({ evidences }: { evidences: EvidenceView[] }) {
  if (evidences.length === 0) {
    return <p className="text-gray-strong text-xs md:text-sm">표시할 근거가 없습니다.</p>;
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {evidences.map((ev, i) => (
        <li key={`${ev.url}-${i}`} className="bg-gray-light rounded-xl p-3.5 text-xs md:text-sm">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={clsx(
                'rounded-md px-2 py-0.5 text-[11px] font-semibold md:text-xs',
                GRADE_STYLE[ev.grade] ?? GRADE_STYLE[3],
              )}
            >
              {GRADE_LABEL[ev.grade] ?? `등급 ${ev.grade}`}
            </span>
            {ev.publisher && <span className="text-gray-strong font-medium">{ev.publisher}</span>}
          </div>
          {ev.quote && (
            <blockquote className="border-primary-light text-black-normal mb-2 border-l-2 pl-3 leading-relaxed">
              {ev.quote}
            </blockquote>
          )}
          <a
            href={ev.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-normal inline-flex max-w-full items-center gap-1 font-medium hover:underline"
          >
            <span className="truncate">{ev.title || ev.url}</span>
            <HiArrowTopRightOnSquare className="shrink-0" />
          </a>
        </li>
      ))}
    </ul>
  );
}

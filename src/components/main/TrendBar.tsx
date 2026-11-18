'use client';

import { useEffect, useState } from 'react';
import { useLatestTrends } from '@/hooks/useLatestTrends';

const ROW = 24;
const INTERVAL_MS = 2500;

/** 실시간 트렌드 키워드를 한 줄씩 돌려 보여 준다. 키워드가 없으면 그리지 않는다. */
export default function TrendBar() {
  const keywords = useLatestTrends(5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (keywords.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % keywords.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, [keywords.length]);

  if (keywords.length === 0) return null;

  return (
    <div className="text-black-normal flex w-full items-center justify-end px-4 md:px-10">
      <div className="flex w-50 items-center rounded-xl border-1 border-gray-200 bg-white p-2 md:w-80 md:gap-4 md:p-4">
        <span className="w-full text-[10px] font-semibold md:w-1/2 md:text-sm">실시간 트렌드</span>
        <div className="relative h-6 overflow-hidden" style={{ width: 180 }} aria-live="polite">
          <div
            className="transition-transform duration-500 ease-out will-change-transform"
            style={{ transform: `translateY(-${index * ROW}px)` }}
          >
            {keywords.map((kw, i) => (
              <div
                key={`${kw}-${i}`}
                className="flex items-center gap-4 text-xs md:text-sm"
                style={{ height: ROW }}
              >
                <span className="font-bold tabular-nums">{i + 1}</span>
                <span className="mr-2 font-bold">{kw}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

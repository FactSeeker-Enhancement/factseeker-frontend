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
    <div className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-white ring-1 ring-white/15">
      <span className="text-xs font-semibold text-yellow-300 md:text-sm">실시간 트렌드</span>
      <div className="relative h-6 w-32 overflow-hidden md:w-40" aria-live="polite">
        <div
          className="transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `translateY(-${index * ROW}px)` }}
        >
          {keywords.map((kw, i) => (
            <div
              key={`${kw}-${i}`}
              className="flex items-center gap-2 text-xs md:text-sm"
              style={{ height: ROW }}
            >
              <span className="font-bold text-white/60 tabular-nums">{i + 1}</span>
              <span className="truncate font-semibold">{kw}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

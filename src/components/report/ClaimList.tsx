'use client';

import { useState } from 'react';
import ClaimVerdictCard from '@/components/report/ClaimVerdictCard';
import type { ClaimView } from '@/types/analysis';

/** 끝난 주장부터 보여 준다. 하나를 고르면 근거가 펼쳐진다. */
export default function ClaimList({ claims }: { claims: ClaimView[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const select = (claimKey: string) => setSelected((cur) => (cur === claimKey ? null : claimKey));

  if (claims.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-black-normal mt-2 text-base font-bold md:text-lg">
        주장별 판정 <span className="text-gray-strong text-sm font-medium">· 눌러서 근거 보기</span>
      </h2>
      {claims.map((c) => (
        <ClaimVerdictCard
          key={c.claimKey}
          claim={c}
          open={selected === c.claimKey}
          onToggle={() => select(c.claimKey)}
        />
      ))}
    </section>
  );
}

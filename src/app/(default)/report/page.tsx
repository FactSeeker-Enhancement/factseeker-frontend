'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ReportView from '@/components/report/ReportView';

/** /report?token=<공개 토큰>[&url=<원래 주소>]. 로그인 없이 볼 수 있다. */
function ReportContent() {
  const sp = useSearchParams();
  const token = sp.get('token')?.trim();
  const url = sp.get('url')?.trim() || undefined;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10">
      <h1 className="text-black-normal mb-4 text-lg font-bold md:text-2xl">분석 결과</h1>
      {url && <p className="text-gray-strong mb-4 text-xs break-all md:text-sm">{url}</p>}
      {token ? (
        <ReportView token={token} url={url} />
      ) : (
        <p className="text-sm text-gray-600">분석할 대상이 없습니다.</p>
      )}
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={null}>
      <ReportContent />
    </Suspense>
  );
}

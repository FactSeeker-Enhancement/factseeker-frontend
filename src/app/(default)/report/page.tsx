'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FaNewspaper, FaYoutube } from 'react-icons/fa';
import { HiArrowTopRightOnSquare } from 'react-icons/hi2';
import ReportView from '@/components/report/ReportView';

const isYoutube = (url: string) => {
  try {
    return /(^|\.)(youtube\.com|youtu\.be)$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

/** /report?token=<공개 토큰>[&url=<원래 주소>]. 로그인 없이 볼 수 있다. */
function ReportContent() {
  const sp = useSearchParams();
  const token = sp.get('token')?.trim();
  const url = sp.get('url')?.trim() || undefined;

  return (
    <div className="bg-gray-light flex-1">
      <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-12 md:pt-10">
        <h1 className="text-black-normal text-xl font-bold md:text-2xl">분석 결과</h1>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-strong hover:text-black-normal mt-2 mb-5 flex max-w-full items-center gap-2 text-xs transition md:text-sm"
          >
            {isYoutube(url) ? (
              <FaYoutube className="shrink-0 text-red-600" size={18} />
            ) : (
              <FaNewspaper className="shrink-0" size={16} />
            )}
            <span className="truncate">{url}</span>
            <HiArrowTopRightOnSquare className="shrink-0" />
          </a>
        )}
        {!url && <div className="mb-5" />}
        {token ? (
          <ReportView token={token} url={url} />
        ) : (
          <p className="text-sm text-gray-600">분석할 대상이 없습니다.</p>
        )}
      </div>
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

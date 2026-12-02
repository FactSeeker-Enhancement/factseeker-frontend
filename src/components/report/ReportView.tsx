'use client';

import { useEffect } from 'react';
import { Spinner } from 'basic-loading';
import ClaimList from '@/components/report/ClaimList';
import FailurePanel from '@/components/report/FailurePanel';
import StatusPanel from '@/components/report/StatusPanel';
import VerdictSummary, { countVerdicts } from '@/components/report/VerdictSummary';
import { useStatusPolling } from '@/hooks/useStatusPolling';
import { useResultDocument } from '@/hooks/useResultDocument';
import { useSearchTracking } from '@/hooks/gtm/useSearchTracking';
import { summaryToView } from '@/types/analysis';
import { useFirstVerdictMeasurement } from '@/hooks/useFirstVerdictMeasurement';

/**
 * 결과 화면. 상태에 따라 진행·실패·결과를 바꿔 보인다.
 * 분석 중에는 상태 응답의 요약(판정·확실성·설명)을, 완료되면 결과 파일을 받아 근거까지 보여 준다.
 * 결과 파일을 받기 전이나 못 받으면 요약으로 보여 준다.
 */
export default function ReportView({ token, url }: { token: string; url?: string }) {
  const { status, error, delay } = useStatusPolling(token);
  const completed = status?.phase === 'COMPLETED';
  const { doc, failed } = useResultDocument(completed ? status?.resultUrl : null);
  const { trackSearchResultLoaded } = useSearchTracking();
  const verdictCount = completed
    ? (doc?.claims.length ?? status?.claims.length ?? 0)
    : (status?.claims.length ?? 0);
  useFirstVerdictMeasurement(
    token,
    verdictCount > 0 && status?.phase !== 'FAILED' && status?.phase !== 'FAILED_TODAY_LIMIT',
  );

  useEffect(() => {
    if (completed) trackSearchResultLoaded(status?.claims.length ?? 0);
    // 완료될 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed]);

  if (error === 'NOT_FOUND') {
    return <Notice text="분석을 찾을 수 없습니다. 주소가 맞는지 확인해 주세요." />;
  }
  if (!status) {
    return error === 'NETWORK' ? (
      <Notice text="서버에 연결하지 못했습니다. 다시 연결하는 중…" />
    ) : (
      <div className="flex justify-center py-16">
        <Spinner option={{ size: 32, bgColor: '#802bff', barColor: '#ccaaff' }} />
      </div>
    );
  }

  if (status.phase === 'FAILED' || status.phase === 'FAILED_TODAY_LIMIT') {
    return <FailurePanel canRetry={status.phase === 'FAILED'} url={url} />;
  }

  if (completed) {
    const claims = doc?.claims ?? status.claims.map(summaryToView);
    const distribution = doc?.distribution ?? countVerdicts(claims.map((c) => c.verdict));
    return (
      <div className="flex flex-col gap-4">
        <VerdictSummary distribution={distribution} />
        {claims.length === 0 ? (
          <Notice text="확인할 수 있는 주장을 찾지 못했습니다." />
        ) : (
          <ClaimList claims={claims} />
        )}
        {failed && <Notice text="근거를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요." />}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <StatusPanel status={status} delay={delay} />
      <ClaimList claims={status.claims.map(summaryToView)} />
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <p className="text-black-normal rounded-2xl bg-white p-6 text-center text-sm shadow-sm md:text-base">
      {text}
    </p>
  );
}

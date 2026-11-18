import { Spinner } from 'basic-loading';
import type { JobStatusView } from '@/types/analysis';

/** 진행 중 상태의 화면 문구 (전략 문서 3.1.7 "사용자에게 보이는 상태"). */
export function message(status: JobStatusView): string {
  switch (status.phase) {
    case 'QUEUED':
      return status.queueAhead && status.queueAhead > 0
        ? `대기 중 (앞에 ${status.queueAhead}건)`
        : '곧 분석을 시작합니다';
    case 'WAITING_WORKER':
      return '작업자 대기 중. 분석 서버가 다시 연결되면 순서대로 진행합니다';
    case 'RUNNING':
      return status.claims.length > 0
        ? `분석 중 (주장 ${status.claims.length}개 판정 완료)`
        : '분석 중';
    case 'DEFERRED_BUDGET':
      return '오늘 분석 한도에 도달했습니다. 내일 자동으로 진행합니다';
    case 'DEFERRED_CREDIT':
      return '일시적으로 분석을 진행할 수 없습니다. 재개되면 자동으로 진행합니다';
    default:
      return '';
  }
}

export default function StatusPanel({
  status,
  reconnecting,
}: {
  status: JobStatusView;
  reconnecting: boolean;
}) {
  const waiting = status.phase === 'DEFERRED_BUDGET' || status.phase === 'DEFERRED_CREDIT';
  return (
    <section
      className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6 text-center shadow-sm md:p-8"
      role="status"
      aria-live="polite"
    >
      {!waiting && <Spinner option={{ size: 32, bgColor: '#802bff', barColor: '#ccaaff' }} />}
      <p className="text-black-normal text-sm font-semibold md:text-lg">{message(status)}</p>
      <p className="text-gray-strong max-w-md text-xs leading-relaxed md:text-sm">
        이 화면을 닫아도 분석은 계속됩니다. 주소를 저장해 두면 나중에 결과를 볼 수 있습니다.
      </p>
      {reconnecting && (
        <p className="text-xs text-amber-700">서버와 연결이 잠시 끊겼습니다. 다시 연결하는 중…</p>
      )}
    </section>
  );
}

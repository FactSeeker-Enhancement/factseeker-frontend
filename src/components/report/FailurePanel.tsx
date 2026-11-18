'use client';

import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import { Button } from '@/components/ui/button';
import { useSubmitAnalysis } from '@/hooks/useSubmitAnalysis';
import { reportPath } from '@/utils/reportPath';

/**
 * 실패 화면. [다시 분석]은 같은 URL로 접수를 다시 보내 새 공개 토큰의 화면으로 간다.
 * 같은 날 같은 콘텐츠가 2번 실패했으면(canRetry=false) 버튼 없이 내일 다시 하라고 안내한다.
 */
export default function FailurePanel({ canRetry, url }: { canRetry: boolean; url?: string }) {
  const router = useRouter();
  const { submit, submitting } = useSubmitAnalysis();

  const retry = async () => {
    if (!url) return;
    const ticket = await submit(url);
    if (!ticket) {
      toast.error('다시 분석을 요청하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');
      return;
    }
    router.replace(reportPath(ticket.token, url));
  };

  return (
    <section
      className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6 text-center shadow-sm md:p-8"
      role="alert"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
        <HiOutlineExclamationTriangle size={28} className="text-rose-600" />
      </span>
      <p className="text-black-normal text-sm font-semibold md:text-lg">
        {canRetry
          ? '분석에 실패했습니다'
          : '분석에 실패했습니다. 오늘은 다시 분석할 수 없습니다. 내일 다시 시도해 주세요'}
      </p>
      {canRetry &&
        (url ? (
          <Button color="purple" size="lg" onClick={retry} disabled={submitting}>
            {submitting ? '요청 중…' : '다시 분석'}
          </Button>
        ) : (
          <Button color="purple" size="lg" onClick={() => router.push('/')}>
            처음 화면에서 다시 요청하기
          </Button>
        ))}
    </section>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Search from '@/components/ui/search';
import LogoStar from '@/components/ui/logo/LogoStar';
import { useSubmitAnalysis } from '@/hooks/useSubmitAnalysis';
import { useSearchTracking } from '@/hooks/gtm/useSearchTracking';
import { reportPath } from '@/utils/reportPath';

/** URL 입력 → 접수(202) → 공개 토큰 화면으로 이동. 로그인 없이도 분석할 수 있다(결과는 공개 토큰으로 봄). */
export default function SearchSection() {
  const [url, setUrl] = useState('');
  const router = useRouter();
  const { submit, submitting } = useSubmitAnalysis();
  const { trackSearchSubmit } = useSearchTracking();

  const onSubmit = async () => {
    if (submitting) return;
    const s = url.trim();
    if (!s) {
      toast.error('분석할 주소를 입력해 주세요.');
      return;
    }
    const normalized = /^https?:\/\//i.test(s) ? s : `https://${s}`;
    trackSearchSubmit(normalized);
    const ticket = await submit(normalized);
    if (!ticket) {
      toast.error('분석 요청에 실패했습니다. 주소를 확인하고 다시 시도해 주세요.');
      return;
    }
    router.push(reportPath(ticket.token, normalized));
  };

  return (
    <div className="border-primary-light flex h-52 w-[80%] flex-col items-center justify-center rounded-2xl border-2 py-0 md:flex-row md:gap-18">
      <p className="text-black-normal text-center text-lg font-bold md:mb-8 md:text-3xl md:leading-9">
        <LogoStar className="-mb-2 h-4 w-4 md:h-10 md:w-10" />
        <span className="text-primary-normal mr-1">FACT</span>
        <span>CHECK</span>
        <span className="block">주장 확인하기</span>
      </p>

      <div className="w-[80%] md:w-150">
        <Search
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeHolder="유튜브 영상이나 뉴스 기사 주소를 입력해 주세요"
          onClick={onSubmit}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
        />
        <p className="text-gray-strong mt-2 ml-2 text-[10px] md:text-sm">
          {submitting
            ? '분석을 요청하는 중입니다…'
            : '영상·기사 속 확인할 수 있는 주장을 뽑아 공개 자료와 대조합니다.'}
        </p>
      </div>
    </div>
  );
}

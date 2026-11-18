import clsx from 'clsx';
import TrendBar from '@/components/main/TrendBar';
import SearchSection from '@/components/main/SearchSection';
import { VERDICT_COLOR, VERDICT_LABEL } from '@/constants/verdict';
import type { VerdictType } from '@/types/analysis';

const STEPS = [
  {
    title: '주소 입력',
    body: '유튜브 영상이나 뉴스 기사 주소를 넣습니다. 로그인하지 않아도 됩니다.',
  },
  { title: '주장 찾기', body: '영상 자막과 기사 본문에서 확인할 수 있는 주장만 골라냅니다.' },
  { title: '자료와 대조', body: '공공 통계와 보도를 찾아 주장마다 판정과 근거를 보여 줍니다.' },
];

/** 판정 4가지 설명 (4.4절 판정 체계). 숫자 %는 쓰지 않는다. */
const LEGEND: { verdict: VerdictType; body: string }[] = [
  { verdict: 'MATCH', body: '공개 자료가 주장과 같은 내용을 담고 있습니다.' },
  { verdict: 'MISMATCH', body: '1차 자료나 독립된 출처 두 곳 이상이 주장과 다릅니다.' },
  { verdict: 'DEPENDS', body: '지표·기간·정의에 따라 결과가 달라집니다.' },
  { verdict: 'INSUFFICIENT', body: '판정할 만큼의 근거를 찾지 못했습니다.' },
];

export default function MainPage() {
  return (
    <>
      {/* 머리글(Header main)의 밤하늘 배경을 이어 받는 검색 영역 */}
      <section className="relative bg-gradient-to-b from-[var(--hero-top)] to-[var(--hero-bottom)] px-4 pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="mx-auto flex w-full max-w-[880px] flex-col items-center gap-5">
          <SearchSection />
          <TrendBar />
        </div>
      </section>

      <section className="bg-gray-light px-4 py-12 md:py-16">
        <div className="mx-auto grid w-full max-w-[1000px] gap-4 md:grid-cols-2 md:gap-6">
          <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-black-normal mb-5 text-lg font-bold md:text-xl">
              이렇게 확인합니다
            </h2>
            <ol className="flex flex-col gap-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="bg-primary-normal flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-black-normal font-semibold">{s.title}</p>
                    <p className="text-gray-strong mt-0.5 text-sm">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-black-normal mb-5 text-lg font-bold md:text-xl">
              판정은 이렇게 읽습니다
            </h2>
            <ul className="flex flex-col gap-3">
              {LEGEND.map((l) => (
                <li key={l.verdict} className="flex items-start gap-3">
                  <span
                    className={clsx(
                      'w-32 shrink-0 rounded-full px-3 py-1 text-center text-xs font-semibold',
                      VERDICT_COLOR[l.verdict],
                    )}
                  >
                    {VERDICT_LABEL[l.verdict]}
                  </span>
                  <span className="text-gray-strong pt-0.5 text-sm">{l.body}</span>
                </li>
              ))}
            </ul>
            <p className="text-gray-strong mt-4 text-xs">
              점수 대신 주장마다 판정과 확실성(높음·보통·낮음)을 보여 줍니다.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

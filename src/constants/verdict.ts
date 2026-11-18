import type { Certainty, VerdictType } from '@/types/analysis';

/** 판정 문구 (4.4절 판정 체계). 불일치는 "확인한 자료 기준"으로 조심스럽게 쓴다. 숫자 %는 쓰지 않는다. */
export const VERDICT_LABEL: Record<VerdictType, string> = {
  MATCH: '자료와 일치',
  MISMATCH: '확인한 자료와 다름',
  DEPENDS: '기준에 따라 다름',
  INSUFFICIENT: '자료 부족',
  WITHHELD: '판단 유보',
  NOT_CHECKABLE: '검증 대상 아님',
};

export const VERDICT_COLOR: Record<VerdictType, string> = {
  MATCH: 'bg-emerald-100 text-emerald-800',
  MISMATCH: 'bg-rose-100 text-rose-800',
  DEPENDS: 'bg-amber-100 text-amber-800',
  INSUFFICIENT: 'bg-gray-100 text-gray-700',
  WITHHELD: 'bg-gray-100 text-gray-700',
  NOT_CHECKABLE: 'bg-gray-100 text-gray-500',
};

/** 분포 막대와 주장 카드 왼쪽 띠에 쓰는 진한 색 */
export const VERDICT_ACCENT: Record<VerdictType, string> = {
  MATCH: 'bg-emerald-500',
  MISMATCH: 'bg-rose-500',
  DEPENDS: 'bg-amber-400',
  INSUFFICIENT: 'bg-gray-400',
  WITHHELD: 'bg-gray-300',
  NOT_CHECKABLE: 'bg-gray-200',
};

/** 분포를 보여 줄 순서 */
export const VERDICT_ORDER: VerdictType[] = [
  'MATCH',
  'MISMATCH',
  'DEPENDS',
  'INSUFFICIENT',
  'WITHHELD',
  'NOT_CHECKABLE',
];

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  HIGH: '확실성 높음',
  MEDIUM: '확실성 보통',
  LOW: '확실성 낮음',
};

/** 출처 등급 (④ 의견은 근거로 쓰지 않아 화면에 오지 않음) */
export const GRADE_LABEL: Record<1 | 2 | 3, string> = {
  1: '① 1차 자료',
  2: '② 독립된 다수 보도',
  3: '③ 단일 보도',
};

export const verdictLabel = (v: string) => VERDICT_LABEL[v as VerdictType] ?? v;
export const verdictColor = (v: string) =>
  VERDICT_COLOR[v as VerdictType] ?? 'bg-gray-100 text-gray-700';
export const verdictAccent = (v: string) => VERDICT_ACCENT[v as VerdictType] ?? 'bg-gray-300';
export const certaintyLabel = (c: string | null) =>
  c ? (CERTAINTY_LABEL[c as Certainty] ?? null) : null;

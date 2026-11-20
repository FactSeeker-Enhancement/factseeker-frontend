/** 접수 결과 (POST /api/analysis → 202). */
export interface JobTicket {
  token: string;
  status: string;
  created: boolean;
  statusUrl: string;
}

/** 공개 상태의 phase (전략 문서 3.1.7 "사용자에게 보이는 상태"). LINKED는 연결된 작업의 상태로 보인다. */
export type Phase =
  | 'QUEUED'
  | 'WAITING_WORKER'
  | 'RUNNING'
  | 'DEFERRED_BUDGET'
  | 'DEFERRED_CREDIT'
  | 'COMPLETED'
  | 'FAILED'
  | 'FAILED_TODAY_LIMIT';

export type VerdictType =
  | 'MATCH'
  | 'MISMATCH'
  | 'DEPENDS'
  | 'INSUFFICIENT'
  | 'WITHHELD'
  | 'NOT_CHECKABLE';

export type Certainty = 'HIGH' | 'MEDIUM' | 'LOW';

/**
 * 근거 한 건. 출처 등급 ①1차 자료 ②독립된 다수 보도 ③단일 보도 (④의견은 근거로 쓰지 않음).
 * 임시 형식: 워커가 보내는 주장 결과의 모양은 4번 단계(실제 파이프라인)에서 확정한다.
 */
export interface EvidenceView {
  grade: 1 | 2 | 3;
  url: string;
  quote: string;
  title?: string;
  publisher?: string;
}

/** 주장 결과의 본문(payload). 임시 형식, 4번 단계에서 확정. */
export interface ClaimPayload {
  claim?: string;
  explanation?: string;
  evidences?: EvidenceView[];
}

/** 주장 하나와 근거 전문 (완료 결과 파일의 claims). */
export interface ClaimView {
  claimKey: string;
  verdict: VerdictType | string;
  certainty: Certainty | string | null;
  payload: ClaimPayload | null;
  /** 근거를 아직 받지 못함(분석 중이거나 결과 파일을 받는 중). 화면이 "끝나면 보입니다"를 띄운다. */
  evidencePending?: boolean;
}

/**
 * 끝난 주장의 요약 (GET /api/public/{token}/status 의 claims). 3,000명이 3초마다 묻는 응답이라
 * 근거 목록은 빼고, 근거 전문은 완료 결과 파일에만 있다(전략 문서 3.3.7).
 */
export interface ClaimSummary {
  claimKey: string;
  verdict: VerdictType | string;
  certainty: Certainty | string | null;
  claim: string | null;
  explanation: string | null;
}

export interface JobStatusView {
  phase: Phase;
  queueAhead: number | null;
  claims: ClaimSummary[];
  /** 완료 결과 파일 주소. CDN 주소이거나, CDN에 올리기 전이면 API 서버의 상대 경로(/api/public/...). */
  resultUrl: string | null;
}

/** 완료 결과 파일 (버전 주소, 내용이 바뀌지 않음). 주장은 중요도 순. */
export interface ResultDocument {
  version?: number;
  url?: string;
  claims: ClaimView[];
  distribution?: Partial<Record<VerdictType, number>>;
  total?: number;
}

/** 상태 응답의 요약을 카드가 그릴 수 있는 모양으로 (근거는 아직 없음). */
export function summaryToView(s: ClaimSummary): ClaimView {
  return {
    claimKey: s.claimKey,
    verdict: s.verdict,
    certainty: s.certainty,
    payload: { claim: s.claim ?? undefined, explanation: s.explanation ?? undefined },
    evidencePending: true,
  };
}

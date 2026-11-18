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

/** 끝난 주장 하나 (GET /api/public/{token}/status 의 claims). */
export interface ClaimView {
  claimKey: string;
  verdict: VerdictType | string;
  certainty: Certainty | string | null;
  payload: ClaimPayload | null;
}

export interface JobStatusView {
  phase: Phase;
  queueAhead: number | null;
  claims: ClaimView[];
  resultUrl: string | null;
}

/** 완료 결과 파일 (CDN, 버전 주소). 임시 형식: 결과 게시는 6번 단계(Q3)에서 확정한다. */
export interface ResultDocument {
  claims: ClaimView[];
  distribution?: Partial<Record<VerdictType, number>>;
}

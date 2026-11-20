'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { fetchResult } from '@/apis/resultApi';
import type { ResultDocument } from '@/types/analysis';

interface DocState {
  url: string | null;
  doc: ResultDocument | null;
  failed: boolean;
}

/**
 * 완료 결과 파일을 한 번 받는다(CDN, 올리기 전이면 API 서버의 대체 경로). 받기 전이나 못 받으면
 * 화면은 상태 응답의 요약으로 보여 준다. 결과는 받은 주소와 함께 저장한다.
 */
export function useResultDocument(resultUrl: string | null | undefined) {
  const [state, setState] = useState<DocState>({ url: null, doc: null, failed: false });

  useEffect(() => {
    if (!resultUrl) return;
    const ctrl = new AbortController();
    fetchResult(resultUrl, ctrl.signal)
      .then((doc) => setState({ url: resultUrl, doc, failed: false }))
      .catch((e) => {
        if (!axios.isCancel(e)) setState({ url: resultUrl, doc: null, failed: true });
      });
    return () => ctrl.abort();
  }, [resultUrl]);

  const current = !!resultUrl && state.url === resultUrl;
  return { doc: current ? state.doc : null, failed: current && state.failed };
}

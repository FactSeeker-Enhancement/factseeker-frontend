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
 * 완료 결과 파일(CDN)을 한 번 받는다. resultUrl이 없으면(결과 게시는 6번 단계에서 붙음) 아무것도 하지 않고,
 * 화면은 상태 응답의 주장 목록으로 결과를 보여 준다. 결과는 받은 주소와 함께 저장한다.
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

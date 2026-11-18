'use client';

import { useEffect, useState } from 'react';
import { latest } from '@/apis/trendApi';

/** 최신 트렌드 키워드. 실패하면 빈 목록(트렌드는 부가 기능이라 오류를 띄우지 않음). */
export function useLatestTrends(limit = 5) {
  const [keywords, setKeywords] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    latest(limit)
      .then((ks) => alive && setKeywords(ks))
      .catch(() => alive && setKeywords([]));
    return () => {
      alive = false;
    };
  }, [limit]);

  return keywords;
}

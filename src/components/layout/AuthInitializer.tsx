'use client';

import { useEffect } from 'react';
import { me } from '@/apis/authApi';
import { getAccessToken } from '@/lib/auth/tokens';
import { useAuthStore } from '@/store/useAuthStore';

/** 화면을 처음 열 때 저장된 토큰으로 me()를 불러 로그인 상태를 복원한다. 토큰이 없거나 실패하면 로그아웃 상태. */
export default function AuthInitializer() {
  const setUser = useAuthStore((s) => s.setUser);
  const clear = useAuthStore((s) => s.clear);

  useEffect(() => {
    if (!getAccessToken()) {
      clear();
      return;
    }
    const ctrl = new AbortController();
    me(ctrl.signal)
      .then(setUser)
      .catch((e) => {
        if (!ctrl.signal.aborted) clear();
        void e;
      });
    return () => ctrl.abort();
  }, [setUser, clear]);

  return null;
}

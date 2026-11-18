'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { me } from '@/apis/authApi';
import { setTokens } from '@/lib/auth/tokens';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * 소셜 로그인 성공 (기존 사용자). Spring OAuth2 성공 처리기가
 * /login/success?accessToken=…&refreshToken=… 로 보낸다. 토큰을 저장하고 주소창에서 바로 지운 뒤
 * me()로 사용자 정보를 받아 첫 화면으로 간다. 신규 사용자는 /oauth2/signup, 실패는 /oauth2/error → /login.
 */
function SocialLoginSuccess() {
  const router = useRouter();
  const sp = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const clear = useAuthStore((s) => s.clear);
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    const access = sp.get('accessToken');
    const refresh = sp.get('refreshToken') ?? undefined;
    // 토큰이 주소창·방문 기록에 남지 않게 먼저 지운다
    window.history.replaceState(null, '', '/login/success');

    if (!access) {
      toast.error('소셜 로그인 정보를 받지 못했습니다. 다시 시도해 주세요.');
      router.replace('/login');
      return;
    }
    setTokens(access, refresh, 'Bearer');
    me()
      .then((user) => {
        setUser(user);
        toast.success('로그인에 성공했습니다');
        router.replace('/');
      })
      .catch(() => {
        clear();
        toast.error('로그인에 실패했습니다. 다시 시도해 주세요.');
        router.replace('/login');
      });
  }, [sp, router, setUser, clear]);

  return <div className="p-6 text-center text-sm">로그인 중...</div>;
}

export default function SocialLoginSuccessPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-sm">로그인 중...</div>}>
      <SocialLoginSuccess />
    </Suspense>
  );
}

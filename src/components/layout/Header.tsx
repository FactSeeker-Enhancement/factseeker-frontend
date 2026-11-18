'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { MdAccountCircle } from 'react-icons/md';
import FrontStars from '@/assets/front_starts.svg';
import BackStars from '@/assets/back_stars.svg';
import Logo from '@/components/ui/logo';
import { logout as logoutApi } from '@/apis/authApi';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * 머리글. main은 첫 화면의 큰 머리글, default는 다른 화면의 작은 머리글.
 * 로그아웃은 서버에 알린 뒤(실패해도) 토큰과 사용자 정보를 지운다.
 */
export default function Header({ variant = 'default' }: { variant?: 'main' | 'default' }) {
  const router = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // 서버가 토큰을 못 지워도 이 브라우저에서는 로그아웃한다
    } finally {
      clear();
      toast.success('로그아웃 되었습니다.');
      router.push('/');
    }
  };

  const authControls = isLoggedIn ? (
    <div className="flex items-center gap-1 text-xs font-semibold md:text-sm">
      <MdAccountCircle size={22} className="opacity-80" />
      <span className="mr-1 opacity-90">{user?.fullname ?? ''}</span>
      <button
        onClick={logout}
        className="cursor-pointer rounded-full px-3 py-1.5 opacity-80 transition hover:bg-current/10 hover:opacity-100"
      >
        로그아웃
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-1 text-xs font-semibold md:text-sm">
      <Link
        href="/login"
        className="rounded-full px-3 py-1.5 opacity-80 transition hover:bg-current/10 hover:opacity-100"
      >
        로그인
      </Link>
      <Link
        href="/sign-up"
        className={
          variant === 'main'
            ? 'rounded-full bg-white/15 px-3 py-1.5 transition hover:bg-white/25'
            : 'bg-primary-normal rounded-full px-3 py-1.5 text-white transition hover:opacity-90'
        }
      >
        회원가입
      </Link>
    </div>
  );

  if (variant === 'main') {
    // 첫 화면 위쪽. 아래 검색 영역(page.tsx)과 같은 밤하늘 배경으로 이어진다.
    return (
      <header className="relative w-full overflow-hidden bg-[var(--hero-top)] px-4 pt-4 text-white md:px-8 md:pt-5">
        <div className="pointer-events-none absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent)] opacity-70">
          <BackStars className="h-full w-full" />
        </div>
        <div className="relative z-20 mx-auto flex w-full max-w-[1200px] flex-col">
          <div className="flex justify-end">{authControls}</div>
          <div className="mt-10 md:mt-14">
            <Logo type="main" />
          </div>
          <p className="mt-3 text-center text-sm font-medium text-white/80 md:mt-4 md:text-xl">
            영상과 기사 속 주장을,{' '}
            <span className="font-semibold text-yellow-300">공개 자료와 대조해 확인합니다</span>
          </p>
          {/* 장식이 위의 로그인·로그아웃 버튼을 덮어 클릭을 막지 않게 */}
          <div className="pointer-events-none absolute right-0 -bottom-6 left-0 z-10 scale-50 [mask-image:linear-gradient(to_bottom,black_50%,transparent)] opacity-60 md:scale-90">
            <FrontStars />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="border-gray-normal/70 sticky top-0 z-50 w-full border-b bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4 md:h-16 md:px-8">
        <div className="shrink-0">
          <Logo />
        </div>
        <div className="text-black-normal flex items-center gap-1 md:gap-2">
          <Link
            href="/"
            className="text-primary-normal hover:bg-primary-light/20 rounded-full px-3 py-1.5 text-xs font-semibold transition md:text-sm"
          >
            새 분석
          </Link>
          {authControls}
        </div>
      </div>
    </header>
  );
}

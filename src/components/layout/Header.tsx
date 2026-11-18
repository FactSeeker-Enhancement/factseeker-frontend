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
    <div className="flex items-center justify-end text-xs font-semibold md:text-base">
      <MdAccountCircle size={24} className="mr-1" />
      <span className="mr-2 opacity-90">{user?.fullname ?? ''}</span>
      <span className="opacity-50">|</span>
      <button onClick={logout} className="cursor-pointer px-2 py-2 hover:underline">
        로그아웃
      </button>
    </div>
  ) : (
    <div className="text-xs font-semibold md:text-sm">
      <Link href="/login" className="hover:underline">
        로그인
      </Link>
      <span className="mx-2 opacity-60">|</span>
      <Link href="/sign-up" className="hover:underline">
        회원가입
      </Link>
    </div>
  );

  if (variant === 'main') {
    return (
      <header className="relative top-0 left-0 flex w-full flex-col items-center overflow-hidden bg-cover px-4 py-8 text-white md:px-8 md:py-6">
        <div className="pointer-events-none absolute inset-0 z-0">
          <BackStars className="h-full w-full pl-14" />
        </div>
        <div className="relative z-20 flex w-full max-w-[1280px] flex-col">
          <div className="flex justify-end">{authControls}</div>
          <Logo type="main" />
          <span className="z-10 mt-0.5 mb-4 flex w-full items-center justify-center gap-1.5 md:mt-4 md:mb-8 md:gap-4">
            <p className="text-center text-[10px] font-semibold md:text-xl">
              영상과 기사 속 주장을,
            </p>
            <p className="text-center text-[10px] font-semibold text-yellow-400 md:text-xl">
              공개 자료와 대조해 확인합니다
            </p>
          </span>
          <hr className="border-outline mx-8 mt-2 md:mx-4 md:mt-4" />
          {/* 장식이 위의 로그인·로그아웃 버튼을 덮어 클릭을 막지 않게 */}
          <div className="pointer-events-none absolute right-0 bottom-10 left-0 z-10 scale-50 opacity-80 md:scale-100">
            <FrontStars />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur">
      <div className="mx-[6%] flex h-16 items-center justify-between md:h-18">
        <div className="shrink-0">
          <Logo />
        </div>
        <div className="text-black-normal flex items-center gap-4">
          <Link href="/" className="hover:text-primary-normal text-xs font-semibold md:text-base">
            새 분석
          </Link>
          {authControls}
        </div>
      </div>
      <div className="border-gray-normal mx-auto w-[90%] border-b" />
    </header>
  );
}

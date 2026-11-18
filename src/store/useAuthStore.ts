'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthState } from '@/types/auth';
import { clearTokens } from '@/lib/auth/tokens';

const isClient = () => typeof window !== 'undefined';

/**
 * 로그인 상태는 이 스토어 하나에만 둔다(모듈 뷰 FE3). API 호출은 화면(LoginForm, Header, AuthInitializer)이
 * authApi로 하고, 결과만 여기에 넣는다.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      user: null,
      setUser: (user) => set({ user, isLoggedIn: user != null }),
      clear: () => {
        clearTokens();
        set({ user: null, isLoggedIn: false });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => (isClient() ? sessionStorage : (undefined as never))),
      partialize: (state) => ({ isLoggedIn: state.isLoggedIn, user: state.user }),
    },
  ),
);

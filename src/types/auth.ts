export interface MeResponse {
  id: number;
  loginId: string;
  fullname: string;
  gender: string;
  ageRange: string;
  phone: string;
  email: string;
  roles: string[];
  provider: 'LOCAL' | string;
  createdAt: string;
  completeProfile: boolean;
}

export interface AuthState {
  isLoggedIn: boolean;
  user: MeResponse | null;

  setUser: (user: MeResponse | null) => void;
  /** 토큰과 사용자 정보를 지운다 (로그아웃·인증 실패). */
  clear: () => void;
}

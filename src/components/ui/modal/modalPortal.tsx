'use client';

import { createPortal } from 'react-dom';

type Props = { children: React.ReactNode };

/** 모달은 사용자가 연 뒤(브라우저에서)만 그려지므로 렌더 중에 #modal을 바로 찾는다. */
export default function ModalPortal({ children }: Props) {
  const el = typeof document === 'undefined' ? null : document.getElementById('modal');
  if (!el) return null;
  return createPortal(children, el);
}

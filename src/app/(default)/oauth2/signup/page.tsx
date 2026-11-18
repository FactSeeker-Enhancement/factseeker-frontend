import { Suspense } from 'react';
import SocialSignupForm from '@/components/auth/SocialSignupForm';

export const dynamic = 'force-dynamic';

export default function SocialSignupPage() {
  return (
    <Suspense fallback={<div className="p-6">확인 중...</div>}>
      <SocialSignupForm />
    </Suspense>
  );
}

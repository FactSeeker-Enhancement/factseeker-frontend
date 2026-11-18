'use client';

import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaUser } from 'react-icons/fa';
import ModalBase from '@/components/ui/modal/ModalBase';
import TextInput from '@/components/ui/button/TextInput';
import { Button } from '@/components/ui/button';
import { resetPassword, sendCode, verifyCode } from '@/apis/accountApi';

type Props = { open: boolean; onClose?: () => void };
type Step = 'send' | 'verify' | 'reset';

const PW_RULE = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/;

/** 비밀번호 찾기: 인증번호 보내기 → 확인(임시 토큰) → 새 비밀번호 설정. 열 때마다 처음 단계부터 시작한다. */
export default function FindPasswordModal({ open, onClose }: Props) {
  return (
    <ModalBase open={open} onClose={onClose}>
      {open && <FindPasswordForm onDone={onClose} />}
    </ModalBase>
  );
}

function FindPasswordForm({ onDone }: { onDone?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>('send');
  const [loginId, setLoginId] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '요청에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'send') {
      if (!loginId.trim() || !email.trim()) return toast.error('아이디와 이메일을 입력해 주세요.');
      return run(async () => {
        toast.success(await sendCode(loginId.trim(), email.trim()));
        setStep('verify');
      });
    }
    if (step === 'verify') {
      if (!code.trim()) return toast.error('인증번호를 입력해 주세요.');
      return run(async () => {
        setTempToken(await verifyCode(email.trim(), code.trim()));
        setStep('reset');
      });
    }
    if (!PW_RULE.test(newPassword)) {
      return toast.error('비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.');
    }
    return run(async () => {
      toast.success(await resetPassword(tempToken, loginId.trim(), newPassword));
      onDone?.();
    });
  };

  const field = 'bg-gray-light text-foreground';
  return (
    <>
      <h3 className="text-black-normal mb-4 text-center text-xl font-bold md:mb-6 md:text-2xl">
        비밀번호 찾기
      </h3>
      <form onSubmit={onSubmit} className="w-full space-y-5 md:space-y-6">
        <TextInput
          ref={inputRef}
          fullWidth
          placeholder="아이디"
          iconLeft={<FaUser />}
          value={loginId}
          disabled={step !== 'send'}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLoginId(e.target.value)}
          className={field}
        />
        <TextInput
          fullWidth
          placeholder="가입한 이메일"
          iconLeft={<FaEnvelope />}
          value={email}
          disabled={step !== 'send'}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
          className={field}
        />
        {step !== 'send' && (
          <TextInput
            fullWidth
            placeholder="이메일로 받은 인증번호 (5분 동안 유효)"
            iconLeft={<FaLock />}
            value={code}
            disabled={step !== 'verify'}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
            className={field}
          />
        )}
        {step === 'reset' && (
          <TextInput
            fullWidth
            type="password"
            placeholder="새 비밀번호"
            iconLeft={<FaLock />}
            value={newPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
            className={field}
          />
        )}
        <Button type="submit" color="black" size="lg" fullWidth disabled={busy}>
          {step === 'send'
            ? '인증번호 받기'
            : step === 'verify'
              ? '인증번호 확인'
              : '비밀번호 바꾸기'}
        </Button>
      </form>
    </>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FaUser } from 'react-icons/fa';
import ModalBase from '@/components/ui/modal/ModalBase';
import TextInput from '@/components/ui/button/TextInput';
import { Button } from '@/components/ui/button';
import { findId } from '@/apis/accountApi';

type Props = { open: boolean; onClose?: () => void };

/** 아이디 찾기: 가입한 이메일로 가린 아이디를 보여 준다. 열 때마다 입력값이 비도록 폼을 새로 그린다. */
export default function FindIdModal({ open, onClose }: Props) {
  return (
    <ModalBase open={open} onClose={onClose}>
      {open && <FindIdForm />}
    </ModalBase>
  );
}

function FindIdForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [found, setFound] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timer);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('이메일을 입력해 주세요.');
      return;
    }
    setBusy(true);
    try {
      setFound(await findId(email.trim()));
    } catch (err) {
      setFound(null);
      toast.error(err instanceof Error ? err.message : '아이디를 찾지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h3 className="text-black-normal mb-4 text-center text-lg font-bold md:mb-6 md:text-xl">
        아이디 찾기
      </h3>
      <form onSubmit={onSubmit} className="space-y-3 md:space-y-4">
        <TextInput
          ref={inputRef}
          iconLeft={<FaUser />}
          fullWidth
          placeholder="가입한 이메일을 입력해 주세요"
          value={email}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
          className="bg-gray-light text-foreground"
        />
        {found && (
          <p className="text-black-normal text-center text-sm">
            가입한 아이디: <strong>{found}</strong>
          </p>
        )}
        <Button type="submit" color="black" size="lg" fullWidth disabled={busy}>
          확인
        </Button>
      </form>
    </>
  );
}

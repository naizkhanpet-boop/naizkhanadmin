'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { adminApi, setToken } from '@/lib/api';
import { ErrorBox } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-8 shadow-card"
        onSubmit={async (e) => {
          e.preventDefault();
          setError('');
          setLoading(true);
          try {
            const d = await adminApi<{ token: string }>('/auth/admin/login', { method: 'POST', body: { email, password } });
            setToken(d.token);
            router.replace('/');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
            setLoading(false);
          }
        }}
      >
        <Image src="/logo.png" alt="Naizkhan.love" width={150} height={100} className="mx-auto h-24 w-auto" priority />
        <h1 className="text-center text-xl font-black text-brown">Super admin</h1>
        <label className="a-label">
          Имэйл
          <input className="a-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="a-label">
          Нууц үг
          <input
            className="a-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <ErrorBox text={error} />
        <button type="submit" disabled={loading} className="a-btn-primary min-h-[46px] text-base">
          {loading ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
        </button>
      </form>
    </div>
  );
}

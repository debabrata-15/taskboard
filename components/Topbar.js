'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function Topbar() {
  const router = useRouter();

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <span className="logo" />
        Taskboard
      </Link>
      <button className="link" onClick={logout}>Log out</button>
    </header>
  );
}
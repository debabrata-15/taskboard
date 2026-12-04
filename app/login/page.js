'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const isLogin = mode === 'login';

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api(`/auth/${mode}`, { method: 'POST', body: form });
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth">
      <div className="auth-intro">
        <h1>Taskboard</h1>
        <p>Plan the work, move it across the board, and see what is left.</p>
        <ol className="rail">
          <li className="todo">To do</li>
          <li className="doing">In progress</li>
          <li className="done">Done</li>
        </ol>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <h2>{isLogin ? 'Log in' : 'Create your account'}</h2>
        {!isLogin && (
          <label>
            Name
            <input value={form.name} onChange={set('name')} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={set('email')} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={set('password')} minLength={6} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary">{isLogin ? 'Log in' : 'Create account'}</button>
        <p className="switch">
          {isLogin ? 'New here?' : 'Already have an account?'}{' '}
          <button
            type="button"
            className="link"
            onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }}
          >
            {isLogin ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </form>
    </main>
  );
}
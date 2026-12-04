import bcrypt from 'bcryptjs';
import { query, run } from '@/lib/db';
import { setSession } from '@/lib/auth';

export async function POST(request) {
  const { name, email, password } = await request.json();

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return Response.json(
      { error: 'Enter a name, an email, and a password of at least 6 characters.' },
      { status: 400 }
    );
  }

  const exists = await query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (exists.length > 0) {
    return Response.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const { id } = await run(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name.trim(), email.toLowerCase(), bcrypt.hashSync(password, 10)]
  );

  await setSession(id);
  return Response.json({ ok: true }, { status: 201 });
}
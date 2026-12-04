import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { setSession } from '@/lib/auth';

export async function POST(request) {
  const { email = '', password = '' } = await request.json();

  const users = await query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  const user = users[0];

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return Response.json({ error: 'Email or password is incorrect.' }, { status: 401 });
  }

  await setSession(user.id);
  return Response.json({ ok: true });
}
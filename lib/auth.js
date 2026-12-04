import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export async function setSession(userId) {
  const token = jwt.sign({ id: userId }, SECRET, { expiresIn: '7d' });
  const store = await cookies();
  store.set('token', token, {
    httpOnly: true, // JavaScript in the browser cannot read it
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete('token');
}

// Returns the logged-in user's id, or null
export async function getUserId() {
  const store = await cookies();
  const token = store.get('token')?.value;
  try {
    return jwt.verify(token, SECRET).id;
  } catch {
    return null;
  }
}

export const unauthorized = () => Response.json({ error: 'Please log in.' }, { status: 401 });
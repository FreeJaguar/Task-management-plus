import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { Role } from '@/generated/prisma';
import { signPayload, verifyPayload } from '@/lib/crypto';

const COOKIE_NAME = 'tmp_auth';

type SessionPayload = {
  userId: string;
  role: Role;
  email: string;
  name: string;
};

export function signSession(payload: SessionPayload) {
  return signPayload(payload, 60 * 60 * 8);
}

export function verifySession(token: string): SessionPayload | null {
  return verifyPayload(token) as SessionPayload | null;
}

export async function getSessionFromCookies() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySession(token);
}

export function getSessionFromRequest(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySession(token);
}

export function authCookieConfig(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8
  };
}

export function clearAuthCookieConfig() {
  return {
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  };
}

export function hasRole(role: Role, allowed: Role[]) {
  return allowed.includes(role);
}

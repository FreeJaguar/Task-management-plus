import { NextResponse } from 'next/server';
import { clearAuthCookieConfig } from '@/lib/auth';

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL('/login', req.url));
  res.cookies.set(clearAuthCookieConfig());
  return res;
}

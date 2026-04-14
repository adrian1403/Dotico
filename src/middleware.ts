import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('session');

  // Protect Admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!sessionCookie) return NextResponse.redirect(new URL('/login', request.url));
    
    try {
      const payload = await decrypt(sessionCookie.value);
      if (!['ADMIN', 'STAFF', 'LOGISTICS', 'ALMACEN'].includes(payload.role)) {
        return NextResponse.redirect(new URL('/', request.url));
      }
    } catch (e) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Protect Customer Portal
  if (request.nextUrl.pathname.startsWith('/perfil')) {
    if (!sessionCookie) return NextResponse.redirect(new URL('/login', request.url));
    try {
      await decrypt(sessionCookie.value);
    } catch (e) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Redirect authenticated users away from login/register
  if (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/registro')) {
    if (sessionCookie) {
      try {
        const payload = await decrypt(sessionCookie.value);
        if (payload) {
          const isAdminArea = ['ADMIN', 'STAFF', 'LOGISTICS', 'ALMACEN'].includes(payload.role);
          return NextResponse.redirect(new URL(isAdminArea ? '/admin/dashboard' : '/perfil', request.url));
        }
      } catch (e) {
        // invalid cookie, ignore
      }
    }
  }

  const response = NextResponse.next();

  // Security Headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // CSP for modern browser protection
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://www.paypal.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.stripe.com https://www.paypal.com; frame-src https://js.stripe.com https://www.paypal.com; object-src 'none';"
  );

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/perfil/:path*', '/login', '/registro'],
};

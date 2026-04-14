import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (!(user as any).isVerified) {
      if (user.role === 'ADMIN') {
        // Auto-verify Admin during first login after security update
        await (prisma as any).user.update({
          where: { id: user.id },
          data: { isVerified: true }
        });
      } else {
        return NextResponse.json({ 
          error: 'Tu cuenta no ha sido verificada aún.', 
          requiresVerification: true,
          email: user.email
        }, { status: 403 });
      }
    }

    const sessionData = { id: user.id, email: user.email, role: user.role };
    const encryptedSessionData = await encrypt(sessionData);

    const cookieStore = await cookies();
    cookieStore.set('session', encryptedSessionData, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 1 day
      path: '/'
    });

    return NextResponse.json({ message: 'Success', user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    console.error("Login Check Error:", error);
    return NextResponse.json({ error: 'Server error', details: String(error) }, { status: 500 });
  }
}

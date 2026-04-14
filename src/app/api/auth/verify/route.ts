import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email y código son obligatorios' }, { status: 400 });
    }

    const user = await (prisma as any).user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    if (user.verificationCode !== code) {
      return NextResponse.json({ error: 'El código de verificación es incorrecto' }, { status: 400 });
    }

    // Activate the user
    await (prisma as any).user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationCode: null
      }
    });

    // Create session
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

    return NextResponse.json({ message: 'Cuenta verificada con éxito', success: true });
  } catch (error) {
    console.error('Verify Error:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

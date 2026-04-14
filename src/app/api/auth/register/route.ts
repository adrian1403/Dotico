import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, password, name, phone, address, country, state } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Nombre, Email y Contraseña son obligatorios' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await (prisma as any).user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'CUSTOMER',
        isVerified: false,
        verificationCode: verificationCode,
        phone,
        address,
        country,
        state
      }
    });

    console.log(`
      -----------------------------------------
      [EMAIL SIMULATOR] 📧
      TO: ${email}
      SUBJECT: Verifica tu cuenta en DOTICO
      CODE: ${verificationCode}
      -----------------------------------------
    `);

    return NextResponse.json({ 
      message: 'Usuario registrado. Por favor verifica tu correo.', 
      requiresVerification: true,
      email: user.email 
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

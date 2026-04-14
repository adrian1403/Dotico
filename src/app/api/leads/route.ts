import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { firstName, lastName, email, phone } = await req.json();

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'Todos los campos son obligatorios' }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
      },
    });

    return NextResponse.json({ message: 'Lead guardado con éxito', lead });
  } catch (error) {
    console.error('Error saving lead:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

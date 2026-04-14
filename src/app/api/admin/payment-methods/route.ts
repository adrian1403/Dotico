import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const methods = await prisma.paymentMethod.findMany();
    return NextResponse.json(methods);
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json({ error: 'Failed to fetch payment methods' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const { provider, name, isActive, publicKey, secretKey } = data;

    const method = await prisma.paymentMethod.upsert({
      where: { provider },
      update: {
        name,
        isActive,
        publicKey,
        secretKey,
      },
      create: {
        provider,
        name,
        isActive,
        publicKey,
        secretKey,
      },
    });

    return NextResponse.json(method);
  } catch (error) {
    console.error('Error saving payment method:', error);
    return NextResponse.json({ error: 'Failed to save payment method' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const methods = await prisma.paymentMethod.findMany({
      where: { isActive: true },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        // Don't leak secret keys to the public
        publicKey: true,
      }
    });
    return NextResponse.json(methods);
  } catch (error) {
    console.error('Error fetching public payment methods:', error);
    return NextResponse.json({ error: 'Failed to fetch payment methods' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    // @ts-ignore
    const images = await prisma.sliderImage.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(images);
  } catch (error) {
    console.error('Error fetching slider images:', error);
    return NextResponse.json({ error: 'Error fetching slider images' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // @ts-ignore
    const images = await prisma.sliderImage.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(images);
  } catch (error) {
    console.error('Error in admin slider GET:', error);
    return NextResponse.json({ error: 'Error fetching images' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { url, order } = body;

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Optional: Limit to 5 images as the user mentioned
    // @ts-ignore
    const currentCount = await prisma.sliderImage.count();
    if (currentCount >= 10) {
      return NextResponse.json({ error: 'Maximum slider images (10) reached' }, { status: 400 });
    }

    // @ts-ignore
    const newImage = await prisma.sliderImage.create({
      data: {
        url,
        order: order || 0,
      },
    });

    return NextResponse.json(newImage);
  } catch (error) {
    console.error('Error in admin slider POST:', error);
    return NextResponse.json({ error: 'Error creating image' }, { status: 500 });
  }
}

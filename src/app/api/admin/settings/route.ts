import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'ADMIN' && session.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // @ts-ignore
    const settings = await prisma.storeSetting.findMany();
    const settingsMap = settings.reduce((acc: Record<string, string>, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json({
      mercado_libre_url: settingsMap['mercado_libre_url'] || 'https://www.mercadolibre.com.mx',
      amazon_store_url: settingsMap['amazon_store_url'] || 'https://www.amazon.com.mx',
      faq_items: settingsMap['faq_items'] || '[]',
      nosotros_content: settingsMap['nosotros_content'] || '',
      privacy_policy: settingsMap['privacy_policy'] || '',
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const updates = Object.entries(body) as [string, string][];

    for (const [key, value] of updates) {
      if (typeof key === 'string' && typeof value === 'string') {
        // @ts-ignore
        await prisma.storeSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        });
      }
    }

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

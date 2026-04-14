import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const user = await prisma.user.findFirst();
    const product = await prisma.product.findFirst();

    if (!user || !product) {
      return NextResponse.json({ error: 'No user or product found' }, { status: 404 });
    }

    const today = new Date();
    const feb = new Date('2026-02-15T10:00:00Z');
    const jan = new Date('2026-01-20T10:00:00Z');

    const orders = [
      { userId: user.id, total: 4500.00, status: 'PAID', createdAt: today },
      { userId: user.id, total: 12890.00, status: 'PAID', createdAt: feb },
      { userId: user.id, total: 9450.00, status: 'PAID', createdAt: jan },
    ];

    for (const o of orders) {
      await prisma.order.create({
        data: {
          total: o.total,
          status: o.status,
          userId: o.userId,
          createdAt: o.createdAt,
          items: {
            create: {
              productId: product.id,
              quantity: 1,
              price: o.total
            }
          }
        }
      });
    }

    return NextResponse.json({ message: '3 Test orders created (Jan, Feb, Today)' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

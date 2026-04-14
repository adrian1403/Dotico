import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: { orders: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(customers);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    if (id === session.id) {
      return NextResponse.json({ error: 'No puedes eliminar tu propia cuenta de administrador' }, { status: 400 });
    }

    // Perform cascading delete in a transaction
    await prisma.$transaction(async (tx) => {
      // 1. Delete Order Items through Orders
      const userOrders = await tx.order.findMany({ where: { userId: id } });
      const orderIds = userOrders.map(o => o.id);
      
      await tx.orderItem.deleteMany({
        where: { orderId: { in: orderIds } }
      });

      // 2. Delete Orders
      await tx.order.deleteMany({ where: { userId: id } });

      // 3. Delete Saved Cards
      await (tx as any).savedCard.deleteMany({ where: { userId: id } });

      // 4. Delete the User
      await tx.user.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete User Error:', error);
    return NextResponse.json({ error: 'Error al eliminar el usuario y sus datos asociados' }, { status: 500 });
  }
}

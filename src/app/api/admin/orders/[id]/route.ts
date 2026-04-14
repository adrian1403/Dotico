import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const isAdmin = session?.role === "ADMIN";
    const isLogistics = session?.role === "LOGISTICS";

    if (!session || (!isAdmin && !isLogistics)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { status, logisticsStatus, shippedAt } = await req.json();
    const { id } = await params;

    const data: any = {};
    if (status !== undefined) data.status = status;
    if (logisticsStatus !== undefined) data.logisticsStatus = logisticsStatus;
    if (shippedAt !== undefined) data.shippedAt = shippedAt ? new Date(shippedAt) : null;

    const updatedOrder = await prisma.order.update({
      where: { id },
      data,
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Error al actualizar el pedido' }, { status: 500 });
  }
}

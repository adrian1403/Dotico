import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { z } from 'zod';

const ProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().nonnegative(),
  category: z.string().optional(),
  imageUrl: z.string().optional().or(z.literal('')),
  isOnSale: z.boolean().optional().default(false),
  freeShipping: z.boolean().optional().default(false),
  fastShipping: z.boolean().optional().default(false),
  isHotSale: z.boolean().optional().default(false),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !['ADMIN', 'ALMACEN'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const json = await req.json();
    
    const validation = ProductSchema.safeParse(json);
    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid product data', details: validation.error.format() }, { status: 400 });
    }

    const data = validation.data;

    // @ts-ignore - Prisma Client Types might be out of sync
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        stock: data.stock,
        category: data.category,
        imageUrl: data.imageUrl,
        isOnSale: data.isOnSale,
        freeShipping: data.freeShipping,
        fastShipping: data.fastShipping,
        isHotSale: data.isHotSale,
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

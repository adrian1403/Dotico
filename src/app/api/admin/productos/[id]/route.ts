import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { z } from 'zod';
import { del } from '@vercel/blob';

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
  
  // New customizable fields
  originalPrice: z.coerce.number().nullable().optional(),
  discountPercentage: z.coerce.number().int().nullable().optional(),
  images: z.array(z.string()).optional(),
  colors: z.array(z.object({ name: z.string(), hex: z.string() })).optional(),
  specIndividual: z.string().nullable().optional(),
  specMatrimonial: z.string().nullable().optional(),
  specQueen: z.string().nullable().optional(),
  specKing: z.string().nullable().optional(),
  specPeso: z.string().nullable().optional(),
  materialEspumas: z.string().nullable().optional(),
  materialTextil: z.string().nullable().optional(),
  materialSoporte: z.string().nullable().optional(),
  envioPremium: z.string().nullable().optional(),
  garantiaNoches: z.string().nullable().optional(),
  garantiaAnos: z.string().nullable().optional(),
  confortDescription: z.string().nullable().optional(),
  specTable: z.string().nullable().optional(),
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

    // Obtener producto existente para comparar la imagen y borrarla si cambió
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    if (existingProduct?.imageUrl && existingProduct.imageUrl !== data.imageUrl) {
      if (existingProduct.imageUrl.includes('vercel-storage.com')) {
        await del(existingProduct.imageUrl).catch(e => console.error('Error eliminando blob viejo:', e));
      }
    }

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
        
        // New customizable fields
        originalPrice: data.originalPrice,
        discountPercentage: data.discountPercentage,
        images: data.images ? JSON.stringify(data.images) : null,
        colors: data.colors ? JSON.stringify(data.colors) : null,
        specIndividual: data.specIndividual,
        specMatrimonial: data.specMatrimonial,
        specQueen: data.specQueen,
        specKing: data.specKing,
        specPeso: data.specPeso,
        materialEspumas: data.materialEspumas,
        materialTextil: data.materialTextil,
        materialSoporte: data.materialSoporte,
        envioPremium: data.envioPremium,
        garantiaNoches: data.garantiaNoches,
        garantiaAnos: data.garantiaAnos,
        confortDescription: data.confortDescription,
        specTable: data.specTable,
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !['ADMIN', 'ALMACEN'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Obtener producto existente para borrar su imagen de Vercel Blob
    const existingProduct = await prisma.product.findUnique({ where: { id } });
    
    if (existingProduct?.imageUrl && existingProduct.imageUrl.includes('vercel-storage.com')) {
      await del(existingProduct.imageUrl).catch(e => console.error('Error eliminando blob en DELETE:', e));
    }

    // Borrar ítems de órdenes asociados para evitar errores de clave foránea (foreign key constraints)
    await prisma.orderItem.deleteMany({
      where: { productId: id },
    });

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Producto eliminado permanentemente' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || !['ADMIN', 'ALMACEN'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    
    // @ts-ignore - Prisma Client Types might be out of sync
    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: parseFloat(data.price),
        stock: parseInt(data.stock, 10),
        category: data.category,
        imageUrl: data.imageUrl,
        isOnSale: !!data.isOnSale,
        freeShipping: !!data.freeShipping,
        fastShipping: !!data.fastShipping,
        isHotSale: !!data.isHotSale,
        
        // New customizable fields
        originalPrice: data.originalPrice ? parseFloat(data.originalPrice) : null,
        discountPercentage: data.discountPercentage ? parseInt(data.discountPercentage, 10) : null,
        images: data.images ? JSON.stringify(data.images) : null,
        colors: data.colors ? JSON.stringify(data.colors) : null,
        specIndividual: data.specIndividual || null,
        specMatrimonial: data.specMatrimonial || null,
        specQueen: data.specQueen || null,
        specKing: data.specKing || null,
        specPeso: data.specPeso || null,
        materialEspumas: data.materialEspumas || null,
        materialTextil: data.materialTextil || null,
        materialSoporte: data.materialSoporte || null,
        envioPremium: data.envioPremium || null,
        garantiaNoches: data.garantiaNoches || null,
        garantiaAnos: data.garantiaAnos || null,
        confortDescription: data.confortDescription || null,
        specTable: data.specTable || null,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

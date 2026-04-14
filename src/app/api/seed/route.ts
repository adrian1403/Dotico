import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    await prisma.product.deleteMany({});
    
    const products = [
      {
        name: 'Cabecera Minimalista Nano',
        description: 'Cabecera minimalista y futurista con diseño elegante y colores claros.',
        price: 1999.00,
        stock: 10,
        imageUrl: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=800&q=80',
        category: 'Cabeceras',
        isOnSale: true,
        freeShipping: true,
        fastShipping: true
      },
      {
        name: 'Colchón Confort Supremo',
        description: 'Descanso profundo con tecnología memory foam y diseño ergonómico.',
        price: 4299.00,
        stock: 5,
        imageUrl: 'https://images.unsplash.com/photo-1536882240095-0379873feb4e?auto=format&fit=crop&w=800&q=80',
        category: 'Colchones',
        isOnSale: false,
        freeShipping: true,
        fastShipping: false
      },
      {
        name: 'Base de Cama Zen',
        description: 'Base de cama de madera clara, estilo minimalista japonés.',
        price: 5499.00,
        stock: 8,
        imageUrl: 'https://images.unsplash.com/photo-1522771731478-44fb10e98031?auto=format&fit=crop&w=800&q=80',
        category: 'Bases',
        isOnSale: true,
        freeShipping: false,
        fastShipping: true
      },
      {
        name: 'Puff Jumbo Dotico',
        description: 'El complemento perfecto para tu espacio, suave y en tonos crema.',
        price: 3998.00,
        stock: 3,
        imageUrl: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=800&q=80',
        category: 'Accesorios',
        isOnSale: false,
        freeShipping: false,
        fastShipping: false,
        isHotSale: false
      },
      // 15 HotSale Products
      ...Array.from({ length: 15 }).map((_, i) => ({
        name: `HotSale Product ${i + 1}`,
        description: `Exclusivo de HotSale: Calidad premium y diseño único para tu hogar. Edición limitada ${i + 1}.`,
        price: 2500 + (i * 150),
        stock: 20,
        imageUrl: `https://images.unsplash.com/photo-${1550000000000 + i}?auto=format&fit=crop&w=800&q=80`,
        category: 'HotSales',
        isOnSale: true,
        freeShipping: true,
        fastShipping: true,
        isHotSale: true
      }))
    ];

    for (const p of products) {
      // @ts-ignore - Prisma Client Types might be out of sync
      await prisma.product.create({ data: p });
    }

    return NextResponse.json({ message: "Database seeded successfully with premium images!" });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json({ error: "Failed to seed", details: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

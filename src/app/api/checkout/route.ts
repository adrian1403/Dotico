import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { z } from 'zod';

const CheckoutSchema = z.object({
  customer: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().min(8).max(20),
  }),
  shipping: z.object({
    address: z.string().min(5),
    city: z.string(),
    state: z.string(),
    zip: z.string(),
  }),
  paymentMethod: z.string(),
  paymentDetails: z.object({
    lastFour: z.string().length(4),
    cardName: z.string().min(3),
  }).nullable().optional(),
  items: z.array(z.object({
    id: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
  })).min(1),
  total: z.number().positive(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    
    // 0. Validation & Sanitization
    const validation = CheckoutSchema.safeParse(json);
    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input data', details: validation.error.format() }, { status: 400 });
    }

    const { customer, shipping, paymentMethod, items, total } = validation.data;

    // 1. Get current session or handle guest
    const session = await getSession();
    let userId = session?.id;

    if (!userId) {
      // Find or create guest user
      const existingUser = await prisma.user.findUnique({
        where: { email: customer.email },
      });

      if (existingUser) {
        userId = existingUser.id;
      } else {
        // Create a guest user account
        const newUser = await prisma.user.create({
          data: {
            email: customer.email,
            name: customer.name,
            password: Math.random().toString(36).slice(-8), // Random temp password
          },
        });
        userId = newUser.id;
      }
    }

    // 2. Create the Order and deduct stock within a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Deduct stock for each item
      for (const item of items) {
        const baseId = item.id.split('-')[0];
        const product = await tx.product.findUnique({
          where: { id: baseId },
        });

        if (!product) {
          throw new Error(`Producto no encontrado: ${item.id}`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para el producto: ${product.name}`);
        }

        await tx.product.update({
          where: { id: baseId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // Create the order
      return tx.order.create({
        data: {
          total,
          userId: userId!,
          status: 'PAID', // Simulating successful payment
          
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
          shippingAddress: shipping.address,
          shippingCity: shipping.city,
          shippingState: shipping.state,
          shippingZip: shipping.zip,

          items: {
            create: items.map((item: any) => ({
              productId: item.id.split('-')[0],
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
      });
    });

    // 3. Save Lead info (optional, but good for marketing)
    await prisma.lead.create({
      data: {
        firstName: customer.name.split(' ')[0],
        lastName: customer.name.split(' ').slice(1).join(' ') || '',
        email: customer.email,
        phone: customer.phone,
      }
    }).catch(err => console.error("Error creating lead:", err));

    // 4. Revalidate paths to clear cache and show updated stock
    revalidatePath('/');
    revalidatePath('/productos');
    revalidatePath('/admin/dashboard');
    revalidatePath('/producto/[id]', 'page');

    return NextResponse.json({ success: true, id: order.id });

  } catch (error: any) {
    console.error('Checkout Error:', error);
    
    // Return specific error messages for known issues
    if (error.message && (
      error.message.startsWith('Stock insuficiente') || 
      error.message.startsWith('Producto no encontrado') ||
      error.message.includes('Foreign key constraint')
    )) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ 
      error: 'Error interno al procesar el pedido',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined 
    }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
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

    // 2. Create the Order with Snapshot Information
    const order = await prisma.order.create({
      data: {
        total,
        userId: userId!,
        status: 'PAID', // Simulating successful payment
        
        // Save professional shipping & customer snapshots
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        shippingAddress: shipping.address,
        shippingCity: shipping.city,
        shippingState: shipping.state,
        shippingZip: shipping.zip,

        items: {
          create: items.map((item: any) => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    });

    // 3. Save Lead info (optional, but good for marketing)
    await prisma.lead.create({
      data: {
        firstName: customer.name.split(' ')[0],
        lastName: customer.name.split(' ').slice(1).join(' ') || '',
        email: customer.email,
        phone: customer.phone,
      }
    });

    return NextResponse.json({ success: true, id: order.id });

  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

// @ts-nocheck
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 0. Clean Up
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.product.deleteMany({});
  
  // 1. Create Users
  const hashedPasswordAdmin = await bcrypt.hash('admin', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@dotico.com',
      password: hashedPasswordAdmin,
      name: 'Admin Dotico',
      role: 'ADMIN',
      isVerified: true
    }
  });

  const hashedPasswordCustomer = await bcrypt.hash('user123', 10);
  const customer = await prisma.user.create({
    data: {
      email: 'cliente@ejemplo.com',
      password: hashedPasswordCustomer,
      name: 'Adrian Pérez',
      role: 'CUSTOMER',
      isVerified: true,
      phone: '55-9876-5432',
      address: 'Calle Falsa 123',
      state: 'CDMX',
      country: 'México'
    }
  });

  // 2. Products
  const products = [
    {
      name: 'Cabecera Nórdica Beige',
      description: 'Cabecera de lino premium con diseño minimalista y futurista.',
      price: 3499.00,
      stock: 10,
      imageUrl: 'https://images.unsplash.com/photo-1617331140180-e8262094733a?auto=format&fit=crop&w=800&q=80',
      category: 'Cabeceras'
    },
    {
      name: 'Colchón Confort Supremo',
      description: 'Descanso profundo con tecnología memory foam y diseño ergonómico.',
      price: 4299.00,
      stock: 5,
      imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
      category: 'Colchones'
    },
    {
      name: 'Base de Cama Zen',
      description: 'Base de cama de madera clara, estilo minimalista japonés.',
      price: 5499.00,
      stock: 8,
      imageUrl: 'https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&w=800&q=80',
      category: 'Bases'
    },
    {
      name: 'Puff Jumbo Dotico',
      description: 'El complemento perfecto para tu espacio, suave y en tonos crema.',
      price: 3998.00,
      stock: 3,
      imageUrl: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=800&q=80',
      category: 'Accesorios'
    }
  ];

  for (const p of products) {
    await prisma.product.create({
      data: p
    });
  }

  const paymentMethods = [
    { provider: 'applepay', name: 'Apple Pay', isActive: false },
    { provider: 'mercadopago', name: 'Mercado Pago', isActive: false },
    { provider: 'visa_mastercard', name: 'Visa/Mastercard', isActive: true },
    { provider: 'stripe', name: 'Stripe', isActive: true },
    { provider: 'paypal', name: 'PayPal', isActive: true },
    { provider: 'googlepay', name: 'Google Pay', isActive: false },
  ];

  for (const method of paymentMethods) {
    await prisma.paymentMethod.upsert({
      where: { provider: method.provider },
      update: { isActive: method.isActive },
      create: method,
    });
  }

  console.log("Database seeded successfully with hashed passwords!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

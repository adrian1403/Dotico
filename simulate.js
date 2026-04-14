const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const user = await prisma.user.findFirst();
  const product = await prisma.product.findFirst();

  if (!user || !product) {
    console.error('No se encontró usuario o producto.');
    process.exit(1);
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
        
        // New Professional Fields
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: "55-1234-5678",
        shippingAddress: "Av. Chapultepec 123",
        shippingCity: "Guadalajara",
        shippingState: "Jalisco",
        shippingZip: "44100",

        items: {
          create: { productId: product.id, quantity: 1, price: o.total }
        }
      }
    });
  }
  console.log('SIMULACIÓN EXITOSA: 3 Órdenes creadas (Ene, Feb, Hoy)');
  process.exit(0);
}
run();

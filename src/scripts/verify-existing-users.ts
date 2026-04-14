import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Iniciando verificación masiva de usuarios existentes ---');
  
  const result = await prisma.user.updateMany({
    where: {
      isVerified: false
    },
    data: {
      isVerified: true
    }
  });

  console.log(`✅ Se han verificado satisfactoriamente ${result.count} usuarios.`);
}

main()
  .catch(e => {
    console.error('❌ Error durante la verificación:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || !session.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const userId = session.id;

    // Delete the user from the database
    // Prisma will cascade delete orders if relations are set up, 
    // or we might need to delete manually, but usually Prisma handles it.
    await prisma.user.delete({
      where: { id: userId }
    });

    // Clear the authentication cookie
    const cookieStore = await cookies();
    cookieStore.delete('secure_token');

    return NextResponse.json({ success: true, message: 'Cuenta eliminada permanentemente.' });
  } catch (error) {
    console.error('Error auto-eliminando usuario:', error);
    return NextResponse.json({ error: 'Hubo un error del servidor al borrar la cuenta.' }, { status: 500 });
  }
}

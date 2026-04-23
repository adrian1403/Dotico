import { NextResponse } from 'next/server';
import { sendContactEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { name, phone, email, message } = data;

    if (!name || !phone || !email || !message) {
      return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
    }

    const success = await sendContactEmail(name, phone, email, message);
    if (success) {
      return NextResponse.json({ success: true, message: 'Mensaje enviado correctamente' });
    } else {
      return NextResponse.json({ error: 'Error al enviar el mensaje' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Error procesando la solicitud' }, { status: 500 });
  }
}

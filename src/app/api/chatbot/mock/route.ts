import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Chatbot message received:", body);

    // Simple automated responses based on keywords
    const msg = body.message?.toLowerCase() || "";
    let reply = "Recibido. Un asesor se pondrá en contacto contigo pronto.";

    if (msg.includes("hola") || msg.includes("buenos días")) {
      reply = "¡Hola! Bienvenido a Dotico. ¿En qué puedo ayudarte hoy?";
    } else if (msg.includes("precio") || msg.includes("cuanto cuesta")) {
      reply = "Nuestros precios varían según el modelo. Puedes ver el catálogo completo en la sección de Productos.";
    } else if (msg.includes("envío") || msg.includes("entrega")) {
      reply = "Contamos con envíos Full a todo el país. La mayoría de nuestros productos llegan en menos de 24-48 horas.";
    }

    return NextResponse.json({ 
      reply,
      status: "success"
    });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

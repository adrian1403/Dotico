import { prisma } from "@/lib/db";
import Link from "next/link";

export const metadata = {
  title: "Preguntas Frecuentes | DOTICO",
  description: "Resuelve tus dudas sobre envíos, pagos y devoluciones con DOTICO.",
};

const defaultFaqs = [
  {
    question: "¿Cuánto tarda en llegar mi pedido?",
    answer: "El tiempo de entrega depende de tu ubicación. En muchas zonas, los pedidos llegan en 24–48 horas. En el resto del país, el tiempo estimado es de 2 a 5 días hábiles.",
  },
  {
    question: "¿Envían a todo México?",
    answer: "Sí, hacemos envíos a toda la República Mexicana desde nuestra fábrica en Jalisco.",
  },
  {
    question: "¿El envío tiene costo?",
    answer: "No. Todos nuestros envíos son gratuitos a toda la República Mexicana.",
  },
  {
    question: "¿Puedo rastrear mi paquete?",
    answer: "Sí. Al confirmarse tu pedido recibirás un número de rastreo para seguir tu paquete en todo momento.",
  },
];

export default async function FAQPage() {
  let faqs = defaultFaqs;

  try {
    const setting = await prisma.storeSetting.findUnique({ where: { key: "faq_items" } });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        faqs = parsed;
      }
    }
  } catch (error) {
    console.error("Error cargando contenido FAQ:", error);
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero Section Banner */}
      <section className="w-full bg-[#00397c] py-20 md:py-32">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-[-0.05em] text-white uppercase mb-6">
            ¿Cómo Podemos Ayudarte?
          </h1>
          <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto">
            Encuentra aquí las respuestas a las preguntas más frecuentes de nuestros clientes.
          </p>
        </div>
      </section>

      {/* FAQ Content Section */}
      <section className="flex-1 container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl shadow-blue-900/5 p-8 md:p-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-10 text-center">
            Preguntas más frecuentes
          </h2>

          <div className="space-y-6">
            {faqs.map((faq, index) => {
              const isHtmlAnswer = faq.answer.includes("<") && faq.answer.includes(">");
              return (
                <details
                  key={index}
                  className="group border border-gray-200 rounded-2xl bg-white focus-within:ring-2 focus-within:ring-[#00397c]/20 overflow-hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 p-6 font-semibold text-gray-900 list-none hover:bg-gray-50/50 transition-colors">
                    <span className="text-lg">{faq.question}</span>
                    <span className="shrink-0 transition-transform duration-300 group-open:-rotate-180 bg-[#00397c]/5 text-[#00397c] p-2 rounded-full">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </span>
                  </summary>

                  <div className="px-6 pb-6 text-gray-600 leading-relaxed text-base border-t border-gray-100 pt-4 bg-gray-50/30">
                    {isHtmlAnswer ? (
                      <div className="prose prose-sm max-w-none [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_p]:my-2 [&_strong]:font-bold [&_em]:italic [&_u]:underline"
                        dangerouslySetInnerHTML={{ __html: faq.answer }}
                      />
                    ) : (
                      faq.answer
                    )}
                  </div>
                </details>
              );
            })}
          </div>
          
          <div className="mt-16 text-center">
            <p className="text-gray-500 mb-4">¿No encontraste lo que buscabas?</p>
            <Link
              href="/contacto"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-[#00397c] rounded-full hover:bg-[#041d42] transition-colors shadow-lg shadow-[#00397c]/20"
            >
              Contactar Soporte
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

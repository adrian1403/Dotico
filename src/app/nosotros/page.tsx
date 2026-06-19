import { prisma } from "@/lib/db";
import Link from "next/link";

export const metadata = {
  title: "Nosotros | DOTICO",
  description: "Conoce la historia, misión y valores de DOTICO.",
};

export default async function NosotrosPage() {
  let content = "DOTICO es una marca comprometida con el diseño, la calidad y el confort. Aquí puedes contar tu historia, misión y valores de la empresa.";

  try {
    const setting = await prisma.storeSetting.findUnique({ where: { key: "nosotros_content" } });
    if (setting?.value) content = setting.value;
  } catch (error) {
    console.error("Error cargando contenido de Nosotros:", error);
  }

  // Check if content is HTML or plain text
  const isHtml = content.includes("<") && content.includes(">");
  
  return (
    <main className="min-h-screen bg-surface">
      <section className="bg-primary py-24">
        <div className="max-w-6xl mx-auto px-6 text-center text-white">
          <p className="font-label text-[10px] uppercase tracking-[0.4em] text-primary/20 mb-4">Nosotros</p>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight">Conoce DOTICO</h1>
          <p className="mt-6 text-base md:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed">
            Descubre la pasión que ponemos en cada diseño y la razón por la que millones de clientes confían en nosotros.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="bg-white rounded-[2.5rem] border border-outline-variant p-10 shadow-xl shadow-primary/5">
          {isHtml ? (
            <div className="prose prose-slate max-w-none text-on-surface [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-5 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-4 [&_p]:my-4 [&_p]:leading-relaxed [&_strong]:font-bold [&_em]:italic [&_u]:underline [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 [&_li]:my-2">
              <div dangerouslySetInnerHTML={{ __html: content }} />
            </div>
          ) : (
            <div className="prose prose-slate max-w-none text-on-surface whitespace-pre-wrap">
              {content}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link href="/contacto" className="inline-flex items-center justify-center rounded-full bg-primary px-10 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-primary-container transition-all shadow-lg shadow-primary/20">
              Contactar al equipo DOTICO
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

import { prisma } from "@/lib/db";

export const metadata = {
  title: "Aviso de Privacidad | DOTICO",
  description: "Consulta nuestro aviso de privacidad y conoce cómo protegemos tus datos.",
};

export default async function PrivacyPolicyPage() {
  let content = "En DOTICO respetamos tu privacidad. Esta página explica cómo recopilamos, usamos y protegemos tus datos personales.";

  try {
    const setting = await prisma.storeSetting.findUnique({ where: { key: "privacy_policy" } });
    if (setting?.value) content = setting.value;
  } catch (error) {
    console.error("Error cargando aviso de privacidad:", error);
  }

  // Check if content is HTML or plain text
  const isHtml = content.includes("<") && content.includes(">");

  return (
    <main className="min-h-screen bg-surface">
      <section className="bg-primary py-24">
        <div className="max-w-6xl mx-auto px-6 text-center text-white">
          <p className="font-label text-[10px] uppercase tracking-[0.4em] text-primary/20 mb-4">Aviso de Privacidad</p>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight">Protegemos tus datos</h1>
          <p className="mt-6 text-base md:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed">
            Conoce con claridad cómo tratamos la información personal que compartes con DOTICO.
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
        </div>
      </section>
    </main>
  );
}

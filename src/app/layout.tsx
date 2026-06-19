import type { Metadata } from "next";
import { Noto_Serif, Work_Sans } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { CartProvider } from "@/lib/context/CartContext";
import CartIcon from "@/components/ui/CartIcon";
import Logo from "@/components/ui/Logo";
import ChatbotWidget from "@/components/ui/ChatbotWidget";
import MobileMenu from "@/components/ui/MobileMenu";
import CartSidebar from "@/components/ui/CartSidebar";
import { prisma } from "@/lib/db";

const notoSerif = Noto_Serif({ 
  subsets: ["latin"], 
  weight: ["400", "700"],
  variable: "--font-noto-serif"
});

const workSans = Work_Sans({ 
  subsets: ["latin"], 
  weight: ["400", "500", "600"],
  variable: "--font-work-sans"
});

export const metadata: Metadata = {
  title: "Dotico - Premium Furniture & Comfort",
  description: "Diseño y confort para tu descanso. Descubre el equilibrio perfecto entre estética minimalista y funcionalidad superior.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Load official stores settings from DB
  let mercadoLibreUrl = "https://www.mercadolibre.com.mx";
  let amazonStoreUrl = "https://www.amazon.com.mx";

  try {
    // @ts-ignore
    const settings = await prisma.storeSetting.findMany();
    const mlSetting = settings.find((s: any) => s.key === "mercado_libre_url");
    const amzSetting = settings.find((s: any) => s.key === "amazon_store_url");
    if (mlSetting) mercadoLibreUrl = mlSetting.value;
    if (amzSetting) amazonStoreUrl = amzSetting.value;
  } catch (error) {
    console.error("Error loading store settings in footer layout:", error);
  }

  return (
    <html lang="es" className={`${notoSerif.variable} ${workSans.variable}`}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body 
        className="min-h-screen flex flex-col antialiased bg-surface text-on-surface"
        suppressHydrationWarning
      >
        <CartProvider>
          {/* Top Fixed Header with Promotional Bar and Nav */}
          <header className="fixed top-0 w-full z-50 bg-white shadow-[0px_4px_20px_rgba(0,0,0,0.04)] border-b border-outline-variant/30">
            <div className="bg-primary text-on-primary py-2 text-center font-bold text-[10px] md:text-xs tracking-widest uppercase">
              HOT SALE DOTICO | Ofertas por tiempo limitado | Envío rápido disponible
            </div>
            <nav className="flex justify-between items-center h-20 px-6 md:px-margin-page max-w-[1440px] mx-auto">
              <Link href="/" className="hover:opacity-85 transition-opacity">
                <Logo variant="dark" size="md" />
              </Link>
              
              <div className="hidden md:flex items-center gap-10">
                <Link href="/productos" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] hover:text-primary transition-colors">Catálogo</Link>
                <Link href="/productos?categoria=Cabeceras" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] hover:text-primary transition-colors">Cabeceras</Link>
                <Link href="/productos?categoria=Colchones" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] hover:text-primary transition-colors">Colchones</Link>
                <Link href="/productos?oferta=true" className="font-label text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b-2 border-primary pb-1">Hot Sale</Link>
                <Link href="/nosotros" className="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] hover:text-primary transition-colors">Nosotros</Link>
              </div>

              <div className="flex items-center gap-4">
                <Link href="/perfil" className="p-2 hover:bg-surface-container rounded-full transition-all text-primary flex items-center justify-center" title="Cuenta">
                  <span className="material-symbols-outlined text-2xl">person</span>
                </Link>
                <CartIcon />
                <MobileMenu />
              </div>
            </nav>
          </header>

          <main className="flex-1 pt-28">
            {children}
          </main>

          {/* Premium Footer */}
          <footer className="bg-surface-container dark:bg-on-surface-variant/10 w-full pt-20 pb-8 border-t border-outline-variant/30">
            <div className="max-w-[1440px] mx-auto px-6 md:px-margin-page grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
              <div className="flex flex-col gap-6">
                <Logo variant="dark" size="lg" />
                <p className="font-body text-sm text-on-surface-variant leading-relaxed max-w-xs">
                  Transformando el descanso con tecnología inteligente y diseño sofisticado para cada hogar.
                </p>
                <div className="flex gap-3">
                  <a href="#" className="w-10 h-10 rounded-full bg-white border border-outline-variant/30 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
                    <span className="material-symbols-outlined text-lg">share</span>
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-white border border-outline-variant/30 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all shadow-sm">
                    <span className="material-symbols-outlined text-lg">thumb_up</span>
                  </a>
                </div>
              </div>
              
              <div className="flex flex-col gap-5">
                <h4 className="font-label text-[11px] uppercase tracking-[0.25em] text-on-surface font-bold">Comprar</h4>
                <ul className="space-y-3 font-body text-sm text-on-surface-variant">
                  <li><Link href="/productos?categoria=Colchones" className="hover:text-primary transition-colors">Colchones Premium</Link></li>
                  <li><Link href="/productos?categoria=Cabeceras" className="hover:text-primary transition-colors">Cabeceras Tapizadas</Link></li>
                  <li><Link href="/productos" className="hover:text-primary transition-colors">Bases de Cama</Link></li>
                  <li><Link href="/productos" className="hover:text-primary transition-colors">Camas Inflables</Link></li>
                  <li><Link href="/productos" className="hover:text-primary transition-colors">Mobiliario RTA</Link></li>
                </ul>
              </div>

              <div className="flex flex-col gap-5">
                <h4 className="font-label text-[11px] uppercase tracking-[0.25em] text-on-surface font-bold">Ayuda</h4>
                <ul className="space-y-3 font-body text-sm text-on-surface-variant">
                  <li><Link href="/contacto" className="hover:text-primary transition-colors">Soporte Técnico</Link></li>
                  <li><Link href="/faq" className="hover:text-primary transition-colors">Garantía de Satisfacción</Link></li>
                  <li><Link href="/contacto" className="hover:text-primary transition-colors">Políticas de Envío</Link></li>
                  <li><Link href="/faq" className="hover:text-primary transition-colors">Preguntas Frecuentes</Link></li>
                  <li><Link href="/aviso-privacidad" className="hover:text-primary transition-colors">Privacidad y Términos</Link></li>
                </ul>
              </div>

              <div className="flex flex-col gap-4">
                <h4 className="font-label text-[11px] uppercase tracking-[0.25em] text-on-surface font-bold">Tiendas Oficiales</h4>
                <div className="flex flex-col gap-3">
                  <a href={mercadoLibreUrl} target="_blank" rel="noopener noreferrer" className="bg-white border border-outline-variant/35 p-3.5 rounded-xl flex items-center gap-3 hover:bg-surface transition-all shadow-sm group">
                    <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">shopping_basket</span>
                    <span className="font-label text-xs font-bold text-on-surface">Mercado Libre</span>
                  </a>
                  <a href={amazonStoreUrl} target="_blank" rel="noopener noreferrer" className="bg-white border border-outline-variant/35 p-3.5 rounded-xl flex items-center gap-3 hover:bg-surface transition-all shadow-sm group">
                    <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">storefront</span>
                    <span className="font-label text-xs font-bold text-on-surface">Amazon Store</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-6 md:px-margin-page pt-8 border-t border-outline-variant/30 flex flex-col md:flex-row justify-between items-center gap-4 text-center">
              <p className="font-body text-xs text-on-surface-variant">
                © 2026 DOTICO Furniture. Restful Luxury. Todos los derechos reservados.
              </p>
              <div className="flex gap-6 text-on-surface-variant">
                <span className="material-symbols-outlined hover:text-primary cursor-pointer transition-colors">payments</span>
                <span className="material-symbols-outlined hover:text-primary cursor-pointer transition-colors">shield</span>
                <span className="material-symbols-outlined hover:text-primary cursor-pointer transition-colors">lock</span>
              </div>
            </div>
          </footer>
          
          <ChatbotWidget />
          <CartSidebar />
        </CartProvider>
      </body>
    </html>
  );
}

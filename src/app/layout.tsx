import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import ChatbotWidget from "@/components/ui/ChatbotWidget";
import Link from "next/link";
import MobileMenu from "@/components/ui/MobileMenu";
import { CartProvider } from "@/lib/context/CartContext";
import CartIcon from "@/components/ui/CartIcon";
import CartSidebar from "@/components/ui/CartSidebar";
import Logo from "@/components/ui/Logo";

const outfit = Outfit({ subsets: ["latin"], weight: ["300", "400", "600", "900"] });

export const metadata: Metadata = {
  title: "Dotico - Formal Minimalist Store",
  description: "Diseño premium para el hogar moderno.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${outfit.className} min-h-screen flex flex-col antialiased`}>
        <CartProvider>
          {/* Announcement Bar */}

        {/* Announcement Bar */}
        <div className="w-full bg-[#00397c] overflow-hidden border-b border-white/20">
          <div className="flex justify-center flex-wrap gap-y-2 font-bold text-white uppercase tracking-widest text-[9px] md:text-[10px] py-3 text-center">
            <div className="flex items-center justify-center flex-wrap">
              <Link href="/productos?oferta=true" className="px-4 md:px-8 hover:opacity-80 transition-opacity whitespace-nowrap">-25% en muebles</Link>
              <span className="w-px h-3 md:h-4 bg-white/30 hidden sm:block"></span>
              <Link href="/productos?envio=true" className="px-4 md:px-8 hover:opacity-80 transition-opacity whitespace-nowrap">Envío Internacional gratis</Link>
              <span className="w-px h-3 md:h-4 bg-white/30 hidden sm:block"></span>
              <Link href="/productos?rapido=true" className="px-4 md:px-8 hover:opacity-80 transition-opacity whitespace-nowrap">Recibe desde 48 hrs</Link>
              <span className="w-px h-3 md:h-4 bg-white/30 hidden sm:block"></span>
              <Link href="/faq" className="px-4 md:px-8 mt-2 sm:mt-0 hover:opacity-80 transition-opacity whitespace-nowrap">Política de Satisfacción</Link>
            </div>
          </div>
        </div>

        <header className="w-full bg-[#00397c] sticky top-0 z-50 shadow-md">
          <div className="container mx-auto px-6 h-20 flex items-center justify-between">
            <Link href="/" className="hover:opacity-90 transition-opacity">
              <Logo variant="light" size="lg" />
            </Link>

            <nav className="hidden md:flex gap-10 text-[10px] font-black text-white/70 uppercase tracking-[0.3em]">
              <Link href="/" className="hover:text-white transition-colors">Inicio</Link>
              <Link href="/productos" className="hover:text-white transition-colors">Productos</Link>
              <Link href="/productos?categoria=Colchones" className="hover:text-white transition-colors">Colchones</Link>
            </nav>

            <div className="flex gap-4 md:gap-6 items-center">
              <Link href="/login" className="hidden sm:block text-[10px] font-black uppercase tracking-[0.2em] text-white/70 hover:text-white transition-colors">Acceso</Link>
              <Link href="/perfil" className="bg-white text-[#00397c] px-6 md:px-8 py-2 md:py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/90 transition-all shadow-xl hover:shadow-white/20 active:scale-95">
                Mi Cuenta
              </Link>
              <CartIcon />
              <MobileMenu />
            </div>
          </div>
        </header>

        <main className="flex-1">
          {children}
        </main>

        <footer className="bg-white">
          <div className="container mx-auto px-6 py-16">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-12 md:gap-8">
              {/* Logo y Redes Sociales */}
              <div className="flex flex-col gap-8 max-w-xs">
                <div className="flex flex-col">
                  <Link href="/" className="hover:opacity-80 transition-opacity mb-4">
                    <Logo variant="dark" size="lg" />
                  </Link>
                  {/* Línea horizontal debajo del logo */}
                  <div className="w-full h-px bg-black opacity-10"></div>
                </div>
                
                {/* Redes Sociales */}
                <div className="flex items-center gap-6 mt-2 text-[#1a1a1a]">
                  <a href="https://facebook.com/mueblesdotico/" target="_blank" rel="noreferrer" className="hover:opacity-70 transition-opacity" aria-label="Facebook">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                    </svg>
                  </a>
                  <a href="https://instagram.com/mueblesdotico" target="_blank" rel="noreferrer" className="hover:opacity-70 transition-opacity" aria-label="Instagram">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                </div>
              </div>

              {/* Enlaces y Navegación Footer */}
              <div className="flex gap-8 text-xs font-bold uppercase tracking-widest text-brand-400">
                <a href="/faq" className="hover:text-[#00397c] transition-colors">FAQ</a>
                <a href="#" className="hover:text-[#00397c] transition-colors">Privacidad</a>
                <a href="#" className="hover:text-[#00397c] transition-colors">Términos</a>
                <a href="/contacto" className="hover:text-[#00397c] transition-colors">Contacto</a>
              </div>
            </div>
          </div>
          {/* Blue Ribbon (Cintilla azul) */}
          <div className="bg-[#00397c]">
            <div className="container mx-auto px-6 py-4 text-center text-[10px] md:text-xs font-medium text-white/80 tracking-wide">
              &copy; {new Date().getFullYear()} Dotico. Hecho con pasión por el diseño minimalista.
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

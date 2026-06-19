import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";
import HeroSlider from "@/components/ui/HeroSlider";

export const dynamic = 'force-dynamic';

export default async function Home() {
  let products: any[] = [];
  let hotSaleProducts: any[] = [];
  let sliderImages: any[] = [];

  try {
    products = await prisma.product.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
    });

    hotSaleProducts = await prisma.product.findMany({
      where: { isHotSale: true },
      take: 4,
      orderBy: { createdAt: "desc" },
    });

    sliderImages = await prisma.sliderImage.findMany({
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Error loading home page data:", error);
  }

  return (
    <div className="w-full bg-surface">
      {/* Hero Section */}
      <HeroSlider initialImages={sliderImages} />

      {/* Benefits Bar */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-margin-page py-stack-lg grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter border-b border-outline-variant/30">
        <div className="flex items-center gap-stack-sm py-4">
          <span className="material-symbols-outlined text-primary text-3xl">local_shipping</span>
          <span className="font-label text-sm text-on-surface-variant font-medium">Mercado Envíos Full</span>
        </div>
        <div className="flex items-center gap-stack-sm py-4">
          <span className="material-symbols-outlined text-primary text-3xl">verified_user</span>
          <span className="font-label text-sm text-on-surface-variant font-medium">Compra segura garantizada</span>
        </div>
        <div className="flex items-center gap-stack-sm py-4">
          <span className="material-symbols-outlined text-primary text-3xl">build</span>
          <span className="font-label text-sm text-on-surface-variant font-medium">Fácil instalación RTA</span>
        </div>
        <div className="flex items-center gap-stack-sm py-4">
          <span className="material-symbols-outlined text-primary text-3xl">support_agent</span>
          <span className="font-label text-sm text-on-surface-variant font-medium">Atención personalizada</span>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-margin-page py-section-padding">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter">
          <Link href="/productos?categoria=Cabeceras" className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer block">
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt="Cabeceras" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCtWY0gzs8IlMqbI2iZ3VeT9Fijq_FT0lChZmME8ll4zxsSleTJu_kmi97HrjH3uwBEHsdykXcvDuJUdNLMfuM-DSj66wm2HkZTYQyYopIEEMMKk_oo_LYPpr0xVI4sxzX-hGEpuEBuq386xjLGy3EP9ML6qqiOXa7l9z4swMRsbcF1axfhneKLCm4aGzSvbdVk5BOtU39CCXAmrvP3lXktQTNRR0U_KyYunSG_fFZjhQ1EeDPPX67fcEYvhXV_MsOPKG3rSAHWGYk"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-stack-md text-white">
              <h3 className="font-headline text-lg md:text-xl font-bold">Cabeceras</h3>
              <p className="font-label text-xs opacity-80">Elegancia para tu cama</p>
            </div>
          </Link>
          
          <Link href="/productos?categoria=Colchones" className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer block">
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt="Colchones" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3fqkoNh9dPmTYeshjBgGFG8XrTTFv0gaJjlUxGWjHLPD3d3YatY_Yc9BJ4JK7WxjPR3mQkeKaD1h6qM3cA8gaefcjWiQyYN7KmXjRTqf2sFuDlFBZjW6odx6tL85JHAF44NJHbpFWXaLCIkK0h9BLa6tVgJJf6wA9BnhOF2qsdI8R9G5qtyIDaWlDuVflsEfrP7aQrfg78ZObsofTxTszzJvPtYZNcB1fWxyGw0Zjy_AwNA-8YyZtFd17aVh0NVXPGEIgHXY5t2s"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-stack-md text-white">
              <h3 className="font-headline text-lg md:text-xl font-bold">Colchones</h3>
              <p className="font-label text-xs opacity-80">El descanso que mereces</p>
            </div>
          </Link>

          <Link href="/productos?categoria=Inflables" className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer block">
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt="Camas Inflables" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWKVt3nbI2ZtaJduLtCaR7AwiruyxM4iXWisgs_i8RuehHc93eqlxFfcNTpOjIxzh8PFSeYiKZOBaoWarszIhvYg6KdfKXLOluCC-WHVxqFWzxq5zfVCKyC2HiU3SWqK0gVTHZUq8T_tf8BLPGXtlQpunyU0beqFdbKN6sjTToLQBCiMbR-MfVbg_9MEe_0NQbE1g1dmPkXB1cjLyogRF7MhspfugYc93GsEFG9HXGyNJ9iQmxhHBweQ3Jh1XWVXbkCezexe6PobE"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-stack-md text-white">
              <h3 className="font-headline text-lg md:text-xl font-bold">Camas Inflables</h3>
              <p className="font-label text-xs opacity-80">Confort en cualquier lugar</p>
            </div>
          </Link>

          <Link href="/productos?categoria=Mobiliario" className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer block">
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              alt="Mobiliario RTA" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDphYs0rwgbHzKw-3zy9lFSHuTB1CSfqto4d-OlI1Ey6RBipTv4eJf__lVLbmGJoQpZjCIDQChW2DXc1rF6OYVqdgLsoaPtCkwXY4f4cFrgH9lxINwFtCzze8kghy7vnn5A_1Wmno4VyKq_O2EvlFgzCX4fgSyzTM1XkOBJvMz0KozlOUpVZ_8U50Bwc0VIql4DzaT-MwaH4eSEztNcF1Ar7VsmNHBjlAAvWKKcRzuBXhL4ch_n9yN09HTRrI7imCQP6fvEINo_yYg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-stack-md text-white">
              <h3 className="font-headline text-lg md:text-xl font-bold">Mobiliario RTA</h3>
              <p className="font-label text-xs opacity-80">Práctico y sofisticado</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Hot Sale / Destacados Section */}
      <section className="bg-surface-container-low py-section-padding px-6 md:px-margin-page">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex justify-between items-end mb-stack-lg">
            <div>
              <span className="text-primary font-label text-sm font-semibold tracking-widest uppercase block mb-1">Oportunidades</span>
              <h2 className="font-headline text-2xl md:text-4xl font-bold">Ofertas Hot Sale</h2>
            </div>
            <Link className="text-primary font-label text-sm font-semibold flex items-center gap-2 hover:underline" href="/productos?oferta=true">
              Ver todas <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {hotSaleProducts.length > 0 ? (
              hotSaleProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              products.slice(0, 4).map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Product Ideal Guide */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-margin-page py-section-padding">
        <h2 className="font-headline text-2xl md:text-3xl font-bold text-center mb-stack-lg">Encuentra tu producto ideal</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <Link href="/productos?categoria=Cabeceras" className="bg-surface-container rounded-3xl p-stack-lg flex flex-col items-center text-center hover:bg-secondary-container transition-colors duration-300 group cursor-pointer">
            <span className="material-symbols-outlined text-4xl text-primary mb-stack-sm group-hover:scale-110 transition-transform duration-300">auto_awesome</span>
            <h4 className="font-label text-sm font-bold mb-2">Para renovar tu recámara</h4>
            <p className="font-body text-xs text-on-surface-variant">Descubre nuestras Cabeceras</p>
          </Link>
          <Link href="/productos?categoria=Colchones" className="bg-surface-container rounded-3xl p-stack-lg flex flex-col items-center text-center hover:bg-secondary-container transition-colors duration-300 group cursor-pointer">
            <span className="material-symbols-outlined text-4xl text-primary mb-stack-sm group-hover:scale-110 transition-transform duration-300">bed</span>
            <h4 className="font-label text-sm font-bold mb-2">Para el máximo confort</h4>
            <p className="font-body text-xs text-on-surface-variant">Explora Colchones Premium</p>
          </Link>
          <Link href="/productos?categoria=Inflables" className="bg-surface-container rounded-3xl p-stack-lg flex flex-col items-center text-center hover:bg-secondary-container transition-colors duration-300 group cursor-pointer">
            <span className="material-symbols-outlined text-4xl text-primary mb-stack-sm group-hover:scale-110 transition-transform duration-300">group</span>
            <h4 className="font-label text-sm font-bold mb-2">Para visitas inesperadas</h4>
            <p className="font-body text-xs text-on-surface-variant">Camas Inflables prácticas</p>
          </Link>
          <Link href="/productos?categoria=Mobiliario" className="bg-surface-container rounded-3xl p-stack-lg flex flex-col items-center text-center hover:bg-secondary-container transition-colors duration-300 group cursor-pointer">
            <span className="material-symbols-outlined text-4xl text-primary mb-stack-sm group-hover:scale-110 transition-transform duration-300">home</span>
            <h4 className="font-label text-sm font-bold mb-2">Optimiza tus espacios</h4>
            <p className="font-body text-xs text-on-surface-variant">Mobiliario RTA Inteligente</p>
          </Link>
        </div>
      </section>

      {/* Confort Inteligente Bento Grid Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-margin-page py-section-padding">
        <div className="mb-stack-lg">
          <h2 className="font-headline text-2xl md:text-4xl font-bold">Confort inteligente DOTICO</h2>
          <p className="text-on-surface-variant font-body text-sm md:text-base mt-2">Tecnología y diseño que se adaptan a tu ritmo de vida.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 md:grid-rows-2 gap-gutter h-auto md:h-[600px]">
          <div className="col-span-12 md:col-span-8 md:row-span-1 bg-surface-container-high rounded-3xl p-stack-lg flex flex-col sm:flex-row gap-stack-lg items-center relative overflow-hidden min-h-[250px] md:min-h-0">
            <div className="flex-1 z-10">
              <h3 className="font-headline text-xl md:text-2xl font-bold mb-2">Diseño Práctico RTA</h3>
              <p className="text-on-surface-variant font-body text-xs md:text-sm max-w-sm">Muebles diseñados para armarse en minutos sin complicaciones, sin herramientas pesadas y con acabados de lujo.</p>
            </div>
            <img 
              className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-80 hidden sm:block" 
              alt="Diseño RTA" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAdslwwnqcgCB82iptRPXZZkBf9Y4zRHdIeTOSflr-LShSKpTB4fzZnklChgaCeVfqmfWlqW1_OHhMSVrMz933AYHMY7FLYb1v4xPLrcdiiosB9dT_brSpyxFOY4J_sw4rPF0w5eePgc5FJbdQPdaDQYp7fsJkbCfCU2t6S6icB-kksuBx6myvla3oC7DVjbxEoAIE0Jpr-fOtWJ0Q5bGCgNFC0LWDvOSefeKdUy4fczIIppbnl2nZzis0t-EbSGT1NQiFvl59T1PI"
            />
          </div>
          
          <div className="col-span-12 md:col-span-4 md:row-span-1 bg-primary text-on-primary rounded-3xl p-stack-lg flex flex-col justify-between min-h-[200px] md:min-h-0">
            <span className="material-symbols-outlined text-5xl">architecture</span>
            <div>
              <h3 className="font-headline text-lg md:text-xl font-bold mb-2">Estilo Moderno</h3>
              <p className="font-label text-xs opacity-80">Líneas limpias que se integran a cualquier decoración.</p>
            </div>
          </div>
          
          <div className="col-span-12 md:col-span-4 md:row-span-1 bg-surface-container-lowest border border-outline-variant/30 rounded-3xl p-stack-lg flex flex-col justify-center items-center text-center min-h-[200px] md:min-h-0">
            <span className="material-symbols-outlined text-5xl text-primary mb-stack-md">check_circle</span>
            <h3 className="font-headline text-lg md:text-xl font-bold mb-2">Materiales Premium</h3>
            <p className="text-on-surface-variant font-body text-xs md:text-sm">Seleccionamos cada textil y espuma para garantizar durabilidad.</p>
          </div>
          
          <div className="col-span-12 md:col-span-8 md:row-span-1 bg-surface-container-low rounded-3xl p-stack-lg flex flex-col justify-end relative overflow-hidden min-h-[250px] md:min-h-0">
            <img 
              className="absolute inset-0 w-full h-full object-cover opacity-20" 
              alt="Envios rapidos" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCRScOqWydVqg6rLVHAunqsVheFSEo_WkI1nOGOAZ8kLebDY790nkQtNyxW4gav5O5mSM5_VdwmFR5ZJ6As29Xy8ny4HS_iNuS-B1h9T-3UKfwWCmUeaFckYt87ssANFwi9fTLSQrRDneuAGfTjUBm9nj5aiMQJhVGwSyd-d59rc18uLGnYtaCjjeTCSTrdROr49KVxEKbzxKS0lUyBlnPU7cXXFEWvtMDFay0Mc3AupMGwAw93WnWe_1MyGUkcT2kV6LqFgFxKbXM"
            />
            <div className="z-10 mt-16 md:mt-0">
              <h3 className="font-headline text-xl md:text-2xl font-bold mb-2">Montaje sin Estrés</h3>
              <p className="text-on-surface-variant font-body text-xs md:text-sm max-w-lg">Nos importa tu tiempo. Por eso simplificamos cada paso del proceso de instalación.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-margin-page py-section-padding overflow-hidden">
        <h2 className="font-headline text-2xl md:text-4xl font-bold mb-stack-lg">Historias de buen descanso</h2>
        <div className="flex gap-gutter overflow-x-auto pb-stack-lg scrollbar-hide hide-scrollbar">
          <div className="min-w-[300px] md:min-w-[400px] bg-white rounded-3xl p-stack-lg shadow-[0px_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex text-primary mb-4">
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
              </div>
              <p className="font-body text-sm md:text-lg mb-stack-md italic text-on-surface leading-relaxed">
                "El colchón DOTICO superó mis expectativas. El soporte es perfecto y el diseño de la cabecera le dio a mi cuarto el toque de lujo que buscaba."
              </p>
            </div>
            <div className="flex items-center gap-stack-sm mt-4">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center font-bold text-primary text-sm">AM</div>
              <div>
                <p className="font-label text-xs md:text-sm font-bold">Andrea Martínez</p>
                <p className="text-on-surface-variant text-[10px] md:text-xs">Cliente Verificado</p>
              </div>
            </div>
          </div>

          <div className="min-w-[300px] md:min-w-[400px] bg-white rounded-3xl p-stack-lg shadow-[0px_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex text-primary mb-4">
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
              </div>
              <p className="font-body text-sm md:text-lg mb-stack-md italic text-on-surface leading-relaxed">
                "Increíble lo fácil que fue armar mi base de cama. Llegó en una caja compacta y las instrucciones son súper claras. ¡Muy recomendado!"
              </p>
            </div>
            <div className="flex items-center gap-stack-sm mt-4">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center font-bold text-primary text-sm">RL</div>
              <div>
                <p className="font-label text-xs md:text-sm font-bold">Ricardo López</p>
                <p className="text-on-surface-variant text-[10px] md:text-xs">Cliente Verificado</p>
              </div>
            </div>
          </div>

          <div className="min-w-[300px] md:min-w-[400px] bg-white rounded-3xl p-stack-lg shadow-[0px_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex text-primary mb-4">
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
                <span className="material-symbols-outlined text-xl">star</span>
              </div>
              <p className="font-body text-sm md:text-lg mb-stack-md italic text-on-surface leading-relaxed">
                "Compré la cama inflable para mis visitas y todos dicen que es más cómoda que una cama normal. Excelente calidad y muy resistente."
              </p>
            </div>
            <div className="flex items-center gap-stack-sm mt-4">
              <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center font-bold text-primary text-sm">SC</div>
              <div>
                <p className="font-label text-xs md:text-sm font-bold">Sofía Castro</p>
                <p className="text-on-surface-variant text-[10px] md:text-xs">Cliente Verificado</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-24 px-6 md:px-margin-page bg-white border-t border-outline-variant/20">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-headline text-2xl md:text-4xl font-bold mb-3">Nuevos Ingresos</h2>
            <p className="font-body text-xs md:text-sm text-on-surface-variant">Lo último en diseño para tu descanso.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

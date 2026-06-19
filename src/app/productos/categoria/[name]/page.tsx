import { prisma } from "@/lib/db";
import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";

export default async function CategoryPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ name: string }>,
  searchParams: Promise<{ tamaño?: string, diseño?: string }>
}) {
  const { name } = await params;
  const decodedName = decodeURIComponent(name);
  
  const { tamaño, diseño } = await searchParams;

  // Adaptive Hero settings based on category name
  let heroImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuBBxO-rVUaZ_ay_WX6EFy_E_bqzOyOjrs-LtwIsmXo9TS0pfSfIvOTP345AQY4zsdX2M0L565JA2Mg9qUy06O2ca2HQuwnZ0KuP2bvHqM_fv0n5MaBLqX1bGzFgbxxe_gMYhHaROcH_p7ZcPrPArZ2hs-zuEQaNRtleE2q7yxRU6UKwoxKvjBiBIsUf54HBNnKXfude8YYmQluMJinBGiP10V4l2VLIdJ8IxaYrAew-3pG3k6sJTOJbd8b8-szc9P_LiG3bIfJZh3Y";
  let heroDescription = "Diseños modernos, tapizados y fáciles de instalar para renovar tu recámara con la sofisticación del descanso de lujo.";
  
  const categoryKey = decodedName.toLowerCase();
  
  if (categoryKey.includes("colch")) {
    heroImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuD3fqkoNh9dPmTYeshjBgGFG8XrTTFv0gaJjlUxGWjHLPD3d3YatY_Yc9BJ4JK7WxjPR3mQkeKaD1h6qM3cA8gaefcjWiQyYN7KmXjRTqf2sFuDlFBZjW6odx6tL85JHAF44NJHbpFWXaLCIkK0h9BLa6tVgJJf6wA9BnhOF2qsdI8R9G5qtyIDaWlDuVflsEfrP7aQrfg78ZObsofTxTszzJvPtYZNcB1fWxyGw0Zjy_AwNA-8YyZtFd17aVh0NVXPGEIgHXY5t2s";
    heroDescription = "Soporte ergonómico, capas de memory foam y materiales de vanguardia diseñados para asegurar un sueño reparador y noches placenteras.";
  } else if (categoryKey.includes("infla")) {
    heroImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuBWKVt3nbI2ZtaJduLtCaR7AwiruyxM4iXWisgs_i8RuehHc93eqlxFfcNTpOjIxzh8PFSeYiKZOBaoWarszIhvYg6KdfKXLOluCC-WHVxqFWzxq5zfVCKyC2HiU3SWqK0gVTHZUq8T_tf8BLPGXtlQpunyU0beqFdbKN6sjTToLQBCiMbR-MfVbg_9MEe_0NQbE1g1dmPkXB1cjLyogRF7MhspfugYc93GsEFG9HXGyNJ9iQmxhHBweQ3Jh1XWVXbkCezexe6PobE";
    heroDescription = "Comodidad y versatilidad sin complicaciones. Camas inflables robustas y elegantes, perfectas para recibir visitas o acampar con total confort.";
  } else if (categoryKey.includes("mobil") || categoryKey.includes("rta")) {
    heroImage = "https://lh3.googleusercontent.com/aida-public/AB6AXuDphYs0rwgbHzKw-3zy9lFSHuTB1CSfqto4d-OlI1Ey6RBipTv4eJf__lVLbmGJoQpZjCIDQChW2DXc1rF6OYVqdgLsoaPtCkwXY4f4cFrgH9lxINwFtCzze8kghy7vnn5A_1Wmno4VyKq_O2EvlFgzCX4fgSyzTM1XkOBJvMz0KozlOUpVZ_8U50Bwc0VIql4DzaT-MwaH4eSEztNcF1Ar7VsmNHBjlAAvWKKcRzuBXhL4ch_n9yN09HTRrI7imCQP6fvEINo_yYg";
    heroDescription = "Mobiliario inteligente RTA (Ready-To-Assemble). Diseños minimalistas, durabilidad premium y montaje rápido sin herramientas pesadas.";
  }

  // Database filtering based on query params
  const where: any = {
    category: {
      contains: decodedName,
    },
  };

  if (tamaño) {
    where.description = {
      contains: tamaño,
    };
  }

  if (diseño) {
    where.OR = [
      { name: { contains: diseño } },
      { description: { contains: diseño } }
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const sizes = ["Individual", "Matrimonial", "Queen Size", "King Size"];
  const designs = ["Lisa", "Vertical", "Horizontal", "Botones"];

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Category Hero */}
      <section className="relative bg-surface-container-low overflow-hidden pt-32 pb-16 px-6 md:px-margin-page">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-4">
            <nav className="text-[10px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant/60 mb-2">
              <Link href="/productos" className="hover:text-primary transition-colors">Productos</Link>
              <span className="mx-2">/</span>
              <span className="text-on-surface-variant">{decodedName}</span>
            </nav>
            <h1 className="text-4xl md:text-5xl font-bold text-on-surface leading-tight tracking-tight">{decodedName} DOTICO</h1>
            <p className="font-body text-sm md:text-base text-on-surface-variant max-w-xl leading-relaxed">
              {heroDescription}
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/productos" className="bg-primary text-on-primary px-8 py-3.5 rounded-xl font-label text-xs font-semibold hover:bg-primary-container active:scale-95 transition-all text-center">
                Comprar todo el catálogo
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full h-[320px] md:h-[400px] rounded-3xl overflow-hidden premium-shadow relative bg-surface-container">
            <img className="w-full h-full object-cover" alt={decodedName} src={heroImage} />
          </div>
        </div>
      </section>

      {/* Sticky Filters Bar */}
      <section className="sticky top-20 z-40 bg-white border-b border-outline-variant/30 py-4 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-6 md:px-margin-page">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-on-surface-variant mr-2">Tamaño:</span>
              <Link 
                href={`/productos/categoria/${name}${diseño ? `?diseño=${diseño}` : ""}`}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  !tamaño ? "bg-primary text-on-primary" : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                }`}
              >
                Todos
              </Link>
              {sizes.map((s) => (
                <Link
                  key={s}
                  href={`/productos/categoria/${name}?tamaño=${s}${diseño ? `&diseño=${diseño}` : ""}`}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                    tamaño === s ? "bg-primary text-on-primary" : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {s}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar w-full md:w-auto">
              <span className="text-xs font-bold text-on-surface-variant mr-2 shrink-0">Diseño:</span>
              <Link 
                href={`/productos/categoria/${name}${tamaño ? `?tamaño=${tamaño}` : ""}`}
                className={`px-4 py-2 rounded-full text-xs font-medium shrink-0 transition-all ${
                  !diseño ? "bg-primary text-on-primary" : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                }`}
              >
                Todos
              </Link>
              {designs.map((d) => (
                <Link
                  key={d}
                  href={`/productos/categoria/${name}?diseño=${d}${tamaño ? `&tamaño=${tamaño}` : ""}`}
                  className={`px-4 py-2 rounded-full text-xs font-medium shrink-0 transition-all ${
                    diseño === d ? "bg-primary text-on-primary" : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  {d}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-section-padding max-w-[1440px] mx-auto px-6 md:px-margin-page">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {products.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-32 bg-white rounded-2xl border border-outline-variant/30 premium-shadow">
            <span className="material-symbols-outlined text-5xl text-outline mb-6">inventory_2</span>
            <p className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant">
              No encontramos productos en esta categoría con los filtros seleccionados.
            </p>
            <Link href={`/productos/categoria/${name}`} className="inline-block mt-6 bg-primary text-on-primary px-6 py-2.5 rounded-xl font-label text-xs font-semibold hover:bg-primary-container active:scale-95 transition-all">
              Limpiar filtros de la categoría
            </Link>
          </div>
        )}
      </section>

      {/* Product Features Highlight */}
      <section className="bg-surface-container border-t border-outline-variant/30 py-section-padding px-6 md:px-margin-page">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="text-center space-y-4">
            <span className="material-symbols-outlined text-primary text-4xl">build</span>
            <h4 className="font-headline text-lg font-bold">Instalación Fácil</h4>
            <p className="font-body text-xs md:text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Diseñadas para montarse en minutos sin necesidad de herramientas complejas o asistencia profesional.
            </p>
          </div>
          <div className="text-center space-y-4">
            <span className="material-symbols-outlined text-primary text-4xl">texture</span>
            <h4 className="font-headline text-lg font-bold">Telas Premium</h4>
            <p className="font-body text-xs md:text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Seleccionamos textiles resistentes al desgaste y de tacto suave para garantizar durabilidad y confort.
            </p>
          </div>
          <div className="text-center space-y-4">
            <span className="material-symbols-outlined text-primary text-4xl">straighten</span>
            <h4 className="font-headline text-lg font-bold">Altura Ajustable</h4>
            <p className="font-body text-xs md:text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Nuestros sistemas de anclaje permiten regular la altura para que luzca perfecta con cualquier colchón.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// Force Recompile 1
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import CreateProductForm from "@/components/admin/CreateProductForm";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "Nuevo Producto | Panel de Administración",
};

export default async function NewProductPage() {
  const session = await getSession();
  if (!session || !["ADMIN", "ALMACEN"].includes(session.role)) redirect("/login");

  const categories = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  }).then(res => res.map(p => p.category).filter(Boolean) as string[]);

  return (
    <div className="min-h-screen bg-brand-50 py-12 px-6">
      <div className="container mx-auto max-w-4xl space-y-8">
        <header className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-brand-100">
          <div>
            <h1 className="text-3xl font-black text-brand-900 tracking-tight uppercase">Nuevo Producto</h1>
            <p className="text-brand-500 mt-1">Completa los datos para añadir un nuevo mueble al catálogo.</p>
          </div>
          <a href="/admin/dashboard" className="text-brand-600 hover:text-brand-900 font-bold uppercase tracking-widest text-xs">
            &larr; Volver al panel
          </a>
        </header>

        <div className="mt-8">
          <CreateProductForm categories={categories} />
        </div>
      </div>
    </div>
  );
}

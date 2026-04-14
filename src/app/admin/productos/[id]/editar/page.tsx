import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import EditProductForm from "@/components/admin/EditProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !["ADMIN", "ALMACEN"].includes(session.role)) redirect("/login");

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id: id }
  });

  const categories = await prisma.product.findMany({
    select: { category: true },
    distinct: ['category'],
  }).then(res => res.map(p => p.category).filter(Boolean) as string[]);

  if (!product) {
    redirect("/admin/dashboard");
  }

  return (
    <div className="min-h-screen bg-brand-50 py-12 px-6">
      <div className="container mx-auto max-w-4xl space-y-8">
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-brand-100">
          <div>
            <h1 className="text-3xl font-bold text-brand-900 tracking-tight">Editar Producto</h1>
            <p className="text-brand-500 mt-1">ID: {product.id}</p>
          </div>
          <a href="/admin/dashboard" className="text-brand-600 hover:text-brand-900 font-medium">
            &larr; Volver al panel
          </a>
        </header>

        <EditProductForm product={product} categories={categories} />
      </div>
    </div>
  );
}

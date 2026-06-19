import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    notFound();
  }

  // Cast product properties for proper typing
  const typedProduct = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl,
    category: product.category,
    isHotSale: product.isHotSale,
    
    originalPrice: product.originalPrice,
    discountPercentage: product.discountPercentage,
    images: product.images,
    
    specIndividual: product.specIndividual,
    specMatrimonial: product.specMatrimonial,
    specQueen: product.specQueen,
    specKing: product.specKing,
    specPeso: product.specPeso,
    
    materialEspumas: product.materialEspumas,
    materialTextil: product.materialTextil,
    materialSoporte: product.materialSoporte,
    
    envioPremium: product.envioPremium,
    garantiaNoches: product.garantiaNoches,
    garantiaAnos: product.garantiaAnos,
    confortDescription: product.confortDescription,
    specTable: product.specTable,
  };

  return <ProductDetailClient product={typedProduct} />;
}

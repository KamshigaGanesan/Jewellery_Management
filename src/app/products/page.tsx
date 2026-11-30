import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { getCollectionsData } from "@/lib/server-data";
import { JEWELRY_IMAGES } from "@/lib/constants";
import { getImageUrl } from "@/lib/content/image";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Jewellery Products | Indiran Jewellers",
  description:
    "Browse our complete range of 22K & 24K gold jewellery, bridal sets, temple jewellery, thali, bangles, and rings in Chavakachcheri, Jaffna.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { products } = await getCollectionsData(resolvedParams.q, resolvedParams.category);

  return (
    <>
      <PageHero
        title="All Jewellery Products"
        subtitle="Explore our comprehensive range of handcrafted Tamil gold jewellery, temple collections, and bridal heirlooms."
        image={getImageUrl(JEWELRY_IMAGES.bridalBanner, 1200, 1600)}
      />
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-10 md:px-8">
        <ProductCatalog
          products={products}
          title="Showroom Catalogue"
          defaultCategory={resolvedParams.category || resolvedParams.q || "all"}
          defaultSearch={resolvedParams.q && !resolvedParams.category ? resolvedParams.q : ""}
        />
      </section>
    </>
  );
}

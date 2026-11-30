import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/PageHero";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { getImageUrl } from "@/lib/content/image";
import { getCollectionBySlug, getProducts } from "@/lib/content/fetch";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Collection Not Found" };
  return {
    title: collection.name,
    description: collection.description,
  };
}

export async function generateStaticParams() {
  const { collections } = await import("@/lib/data/mock");
  return collections.map((c) => ({
    slug: typeof c.slug === "string" ? c.slug : c.slug.current,
  }));
}

const SLUG_TO_CATEGORY: Record<string, string> = {
  "temple-jewelry": "temple",
  "wedding-thali": "thali",
  "jaffna-heritage": "haram",
  "daily-gold": "gold",
  "haram-collection": "haram",
  "jimikki-collection": "jimikki",
  "bangles-collection": "bangles",
  "rings-collection": "rings",
  "antique-collection": "antique",
};

export default async function CollectionDetailPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const allProducts = await getProducts();
  const defaultCategory = SLUG_TO_CATEGORY[slug] || "all";

  return (
    <>
      <PageHero
        title={collection.name}
        subtitle={collection.description}
        image={getImageUrl(collection.bannerImage)}
      />
      <section className="section-padding pt-8">
        <div className="mx-auto max-w-7xl">
          <ProductCatalog
            products={allProducts}
            defaultCategory={defaultCategory}
            title={`${collection.name} Catalog`}
          />
        </div>
      </section>
    </>
  );
}

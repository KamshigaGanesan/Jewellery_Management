import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductDetail } from "@/lib/server-data";
import { SHOP } from "@/lib/constants";
import { ProductDetail } from "@/components/products/ProductDetail";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/content/types";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductDetail(slug);
  if (!data) return { title: "Product Not Found" };
  const productName = data.product?.name || "Jewellery Piece";
  const productDesc = data.product?.description || `${productName} - Traditional 22K/24K Tamil gold jewellery at Indiran Jewellers.`;
  return {
    title: `${productName} | ${SHOP.name}`,
    description: productDesc,
    openGraph: {
      title: `${productName} | ${SHOP.name}`,
      description: productDesc,
    },
  };
}

export async function generateStaticParams() {
  const { products } = await import("@/lib/data/mock");
  return products.map((p) => ({
    slug: typeof p.slug === "string" ? p.slug : p.slug?.current || String(p._id),
  }));
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const data = await getProductDetail(slug);
  if (!data) notFound();
  const { product, related, reviews } = data;

  const productForClient = {
    ...product,
    _id: String(product._id),
    slug: typeof product.slug === "string" ? product.slug : product.slug?.current || slug,
  } as unknown as Product;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 pt-24 md:px-8 md:pt-28">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-[var(--color-text-muted)]">
        <Link href="/" className="hover:text-gold transition-colors">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/collections" className="hover:text-gold transition-colors">
          Collections
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-text)] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Showcase with image, zoom, details */}
      <div className="luxury-panel p-6 md:p-10 shadow-[0_24px_90px_rgba(122,84,40,0.08)]">
        <ProductDetail product={productForClient} />
      </div>

      {/* Reviews & Related Products */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="luxury-card p-6">
          <h2 className="font-serif text-xl font-semibold text-[#2b1c15]">Customer Reviews</h2>
          <div className="mt-4 space-y-3 text-sm">
              {
                reviews.map((review: any) => (
                  <div key={String(review._id)} className="rounded-xl border border-gold/15 bg-white/60 p-4 shadow-sm">
                    <p className="text-gold font-medium">{"★".repeat(review.rating)}</p>
                    <p className="text-[var(--color-text-muted)] mt-1.5">{review.comment}</p>
                  </div>
                ))
              }
            {
                reviews.length === 0 && (
                  <p className="text-[var(--color-text-muted)] text-sm">
                    No customer reviews recorded yet for this piece. Contact our showroom for customer testimonials.
                  </p>
                )
              }
          </div>
        </div>

        <div className="luxury-card p-6">
          <h2 className="font-serif text-xl font-semibold text-[#2b1c15]">Related Jewellery</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {
                related.map((item: any) => {
                  const itemSlug = typeof item.slug === "string" ? item.slug : item.slug?.current || String(item._id);
                  return (
                    <Link
                      key={String(item._id || itemSlug)}
                      href={`/products/${itemSlug}`}
                      className="group rounded-xl border border-gold/15 bg-white/60 p-4 transition-all duration-300 hover:border-gold/40 hover:shadow-md"
                    >
                      <p className="font-serif font-medium text-[#2b1c15] group-hover:text-gold transition-colors">{item.name}</p>
                      <p className="mt-1 text-sm font-medium text-gold">
                        {formatPrice(item.displayPrice ?? item.estimatedPrice ?? item.price ?? 0)}
                      </p>
                    </Link>
                  );
                })
              }
            {
                related.length === 0 && (
                  <p className="text-[var(--color-text-muted)] text-sm sm:col-span-2">
                    Explore our full catalogue in the{" "}
                    <Link href="/collections" className="text-gold underline hover:text-gold-dark">
                      Collections showroom
                    </Link>
                    .
                  </p>
                )
              }
          </div>
        </div>
      </div>
    </section>
  );
}

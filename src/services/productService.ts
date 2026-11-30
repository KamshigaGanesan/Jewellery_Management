import { api } from "./api";
import type { ProductLike } from "@/lib/commerce";

export type ProductQueryParams = {
  q?: string;
  category?: string;
  sort?: "newest" | "priceAsc" | "priceDesc";
};

export type CreateProductInput = {
  name: string;
  slug?: string;
  description?: string;
  category: string;
  tags?: string[];
  media?: Array<{ url: string; type: "image" | "video" }>;
  imageUrl?: string;
  goldPurity?: string;
  weightInGrams: number;
  makingCharge?: number;
  wastagePercent?: number;
  estimatedPrice?: number;
  stock?: number;
  isAvailable?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
};

export type UpdateProductInput = Partial<CreateProductInput>;

export async function getProducts(params?: ProductQueryParams) {
  const query = new URLSearchParams();
  if (params?.q) query.set("q", params.q);
  if (params?.category && params.category !== "all") query.set("category", params.category);
  if (params?.sort) query.set("sort", params.sort);

  const queryString = query.toString();
  const url = `/api/products${queryString ? `?${queryString}` : ""}`;
  return api.get<{ products: ProductLike[] }>(url);
}

export async function getProductBySlug(slug: string) {
  return api.get<{ product: ProductLike }>(`/api/products/${slug}`);
}

export async function createProduct(input: CreateProductInput) {
  return api.post<{ product: ProductLike }>("/api/products", input);
}

export async function updateProduct(slug: string, input: UpdateProductInput) {
  return api.patch<{ product: ProductLike }>(`/api/products/${slug}`, input);
}

export async function deleteProduct(slug: string) {
  return api.delete<{ ok: boolean }>(`/api/products/${slug}`);
}

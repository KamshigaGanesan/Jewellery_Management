"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProductLike } from "@/lib/commerce";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  type ProductQueryParams,
  type CreateProductInput,
  type UpdateProductInput,
} from "@/services/productService";

export function useProducts(params?: ProductQueryParams, initialData?: ProductLike[]) {
  const [products, setProducts] = useState<ProductLike[]>(initialData ?? []);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProducts(params);
      setProducts(res.products);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, [params?.q, params?.category, params?.sort]);

  useEffect(() => {
    if (!initialData) {
      fetchProducts();
    }
  }, [initialData, fetchProducts]);

  const addProduct = useCallback(
    async (input: CreateProductInput) => {
      setLoading(true);
      setError(null);
      try {
        const res = await createProduct(input);
        setProducts((prev) => [res.product, ...prev]);
        return res.product;
      } catch (err: any) {
        const msg = err?.message || "Failed to create product";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const editProduct = useCallback(
    async (slug: string, input: UpdateProductInput) => {
      setLoading(true);
      setError(null);
      try {
        const res = await updateProduct(slug, input);
        setProducts((prev) =>
          prev.map((p) => (p.slug === slug || p._id === slug ? res.product : p))
        );
        return res.product;
      } catch (err: any) {
        const msg = err?.message || "Failed to update product";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const removeProduct = useCallback(
    async (slug: string) => {
      setLoading(true);
      setError(null);
      try {
        await deleteProduct(slug);
        setProducts((prev) => prev.filter((p) => p.slug !== slug && p._id !== slug));
      } catch (err: any) {
        const msg = err?.message || "Failed to delete product";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
    addProduct,
    editProduct,
    removeProduct,
  };
}

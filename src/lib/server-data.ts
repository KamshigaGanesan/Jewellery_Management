import { cache } from "react";
import { connectToDatabase } from "@/lib/db";
import { CategoryModel, GoldRateModel, ProductModel, ReviewModel } from "@/lib/models";
import * as mock from "@/lib/data/mock";
import {
  calculateEstimatedPrice,
  summarizeGoldRates,
  getProductCategorySlug,
  type GoldRateRecord,
  type GoldRateSummary,
  type ProductLike,
} from "@/lib/commerce";

function toPlain<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

function resolveSlug(slug: string | { current?: string } | undefined): string {
  if (!slug) return "";
  return typeof slug === "string" ? slug : slug.current || "";
}

export function getFallbackGoldRateSummary(): GoldRateSummary {
  let p22k = 45000;
  let p24k = 48875;
  let today = new Date().toISOString().slice(0, 10);
  try {
    const fs = require("fs");
    const path = require("path");
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "admin-state.json"), "utf8");
    const parsed = JSON.parse(raw);
    if (parsed.goldPrice?.price22k) p22k = parsed.goldPrice.price22k;
    if (parsed.goldPrice?.price24k) p24k = parsed.goldPrice.price24k;
  } catch {
    p22k = Math.round((mock.goldPrice?.price22k || 360000) / 8);
    p24k = Math.round((mock.goldPrice?.price24k || 391000) / 8);
    today = (mock.goldPrice?.lastUpdated || today).slice(0, 10);
  }
  return {
    recordedOn: today,
    updatedAt: today,
    updatedBy: "Showroom",
    gold22k: p22k,
    gold24k: p24k,
    silver: null,
    change22k: 0,
    change24k: 0,
    changeSilver: 0,
    history: [
      {
        _id: "mock-22k",
        type: "22K",
        pricePerGram: p22k,
        recordedOn: today,
        updatedBy: "Showroom",
      },
      {
        _id: "mock-24k",
        type: "24K",
        pricePerGram: p24k,
        recordedOn: today,
        updatedBy: "Showroom",
      },
    ],
  };
}

export const getHomeData = cache(async function getHomeData() {
  try {
    await connectToDatabase();
    const [featured, trending, latestArrivals, categories, latestRates] = await Promise.all([
      ProductModel.find({ isFeatured: true }).sort({ createdAt: -1 }).limit(8).lean(),
      ProductModel.find({ isTrending: true }).sort({ createdAt: -1 }).limit(8).lean(),
      ProductModel.find().sort({ createdAt: -1 }).limit(8).lean(),
      CategoryModel.find().sort({ name: 1 }).limit(9).lean(),
      GoldRateModel.find().sort({ recordedOn: -1, updatedAt: -1 }).limit(2).lean(),
    ]);

    const rateSummary = latestRates.length > 0 ? summarizeGoldRates(latestRates as GoldRateRecord[]) : getFallbackGoldRateSummary();

    const withPrices = (items: ProductLike[]) =>
      items.map((product) => ({
        ...product,
        displayPrice: calculateEstimatedPrice(product, rateSummary),
      }));

    const finalArrivals = latestArrivals.length > 0 ? withPrices(latestArrivals as ProductLike[]) : mock.products.slice(0, 8);
    const finalFeatured = featured.length > 0 ? withPrices(featured as ProductLike[]) : mock.products.filter((p) => p.featured);
    const finalTrending = trending.length > 0 ? withPrices(trending as ProductLike[]) : mock.products.filter((p) => p.isBestSeller);

    return toPlain({
      featured: finalFeatured,
      trending: finalTrending,
      latestArrivals: finalArrivals,
      categories,
      latestRates: rateSummary,
    });
  } catch {
    const rateSummary = getFallbackGoldRateSummary();
    return toPlain({
      featured: mock.products.filter((p) => p.featured),
      trending: mock.products.filter((p) => p.isBestSeller),
      latestArrivals: mock.products.slice(0, 8),
      categories: [],
      latestRates: rateSummary,
    });
  }
});

const memoryCache = new Map<string, { data: any; expiry: number }>();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

export const getCollectionsData = cache(async function getCollectionsData(query?: string, category?: string) {
  const cacheKey = `collections_${query || ""}_${category || ""}`;
  const cachedItem = memoryCache.get(cacheKey);
  if (cachedItem && cachedItem.expiry > Date.now()) {
    return cachedItem.data;
  }

  let result;
  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};
    if (query) filter.name = { $regex: query, $options: "i" };
    if (category) filter.category = category;

    const [products, categories] = await Promise.all([
      ProductModel.find(filter).populate("category", "name slug").sort({ createdAt: -1 }).lean(),
      CategoryModel.find().sort({ name: 1 }).lean(),
    ]);

    if (products.length > 0) {
      result = toPlain({ products, categories });
    } else {
      let mockFiltered = mock.products;
      if (query) {
        const q = query.toLowerCase();
        mockFiltered = mockFiltered.filter((p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
      }
      if (category && category !== "all") {
        const cat = category.toLowerCase();
        mockFiltered = mockFiltered.filter((p) => getProductCategorySlug(p as ProductLike).toLowerCase().includes(cat) || p.name.toLowerCase().includes(cat));
      }
      result = toPlain({ products: mockFiltered, categories });
    }
  } catch {
    let mockFiltered = mock.products;
    if (query) {
      const q = query.toLowerCase();
      mockFiltered = mockFiltered.filter((p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
    }
    if (category && category !== "all") {
      const cat = category.toLowerCase();
      mockFiltered = mockFiltered.filter((p) => getProductCategorySlug(p as ProductLike).toLowerCase().includes(cat) || p.name.toLowerCase().includes(cat));
    }
    result = toPlain({ products: mockFiltered, categories: [] });
  }

  memoryCache.set(cacheKey, { data: result, expiry: Date.now() + CACHE_TTL_MS });
  return result;
});

export type ProductDetailData = {
  product: ProductLike;
  related: ProductLike[];
  latestRates: GoldRateSummary;
  reviews: Array<{ _id?: string; rating: number; comment: string }>;
};

export const getProductDetail = cache(async function getProductDetail(slug: string): Promise<ProductDetailData | null> {
  const cacheKey = `product_${slug}`;
  const cachedItem = memoryCache.get(cacheKey);
  if (cachedItem && cachedItem.expiry > Date.now()) {
    return cachedItem.data;
  }

  let result = null;
  try {
    await connectToDatabase();
    const product = await ProductModel.findOne({ slug }).populate("category", "name slug").lean();
    if (product) {
      const categoryId =
        typeof product.category === "object" && product.category !== null
          ? product.category._id ?? product.category
          : product.category;
      const [related, rateRecords, reviews] = await Promise.all([
        ProductModel.find({ category: categoryId, slug: { $ne: slug } }).limit(4).lean(),
        GoldRateModel.find().sort({ recordedOn: -1, updatedAt: -1 }).limit(1).lean(),
        ReviewModel.find({ product: product._id }).sort({ createdAt: -1 }).lean(),
      ]);
      const latestRates = summarizeGoldRates(rateRecords as GoldRateRecord[]);

      result = toPlain({
        product: {
          ...product,
          displayPrice: calculateEstimatedPrice(product as ProductLike, latestRates),
        },
        related: related.map((item) => ({
          ...item,
          displayPrice: calculateEstimatedPrice(item as ProductLike, latestRates),
        })),
        latestRates,
        reviews,
      });
    }
  } catch {
    // Continue to mock fallback
  }

  if (!result) {
    // Fallback to mock products
    const mockProduct = mock.products.find((p) => resolveSlug(p.slug) === slug);
    if (!mockProduct) return null;

    const latestRates = getFallbackGoldRateSummary();
    const related = mock.products
      .filter((p) => p.category === mockProduct.category && resolveSlug(p.slug) !== slug)
      .slice(0, 4)
      .map((item) => ({
        ...item,
        displayPrice: item.price,
      }));

    result = toPlain({
      product: {
        ...mockProduct,
        displayPrice: mockProduct.price,
        weightInGrams: parseInt(mockProduct.weight || "0", 10) || undefined,
      },
      related,
      latestRates,
      reviews: [],
    });
  }

  if (result) {
    memoryCache.set(cacheKey, { data: result, expiry: Date.now() + CACHE_TTL_MS });
  }
  return result;
});


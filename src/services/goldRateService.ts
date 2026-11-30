import { api } from "./api";
import type { GoldRateSummary, GoldRateRecord } from "@/lib/commerce";

export type UpdateGoldRateInput = {
  date?: string;
  recordedOn?: string;
  gold22k?: number;
  gold24k?: number;
  updatedBy?: string;
  rates?: Array<{ type: "22K" | "24K"; pricePerGram: number }>;
};

export type PatchGoldRateInput = {
  id: string;
  pricePerGram?: number;
  recordedOn?: string;
  updatedBy?: string;
};

export type DeleteGoldRateInput = {
  id: string;
};

export async function getGoldRates() {
  return api.get<{ rates: GoldRateSummary }>("/api/gold-rates", { cache: "no-store" });
}

export async function updateGoldRates(input: UpdateGoldRateInput) {
  return api.post<{ rates: GoldRateSummary }>("/api/gold-rates", input);
}

export async function patchGoldRate(input: PatchGoldRateInput) {
  return api.patch<{ rates: GoldRateSummary }>("/api/gold-rates", input);
}

export async function deleteGoldRate(id: string) {
  return api.delete<{ rates: GoldRateSummary }>("/api/gold-rates", { id });
}

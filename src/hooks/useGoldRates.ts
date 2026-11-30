"use client";

import { useCallback, useEffect, useState } from "react";
import type { GoldRateSummary } from "@/lib/commerce";
import {
  getGoldRates,
  updateGoldRates,
  patchGoldRate,
  deleteGoldRate,
  type UpdateGoldRateInput,
  type PatchGoldRateInput,
} from "@/services/goldRateService";

export function useGoldRates(initialData?: GoldRateSummary | null) {
  const [rates, setRates] = useState<GoldRateSummary | null>(initialData ?? null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getGoldRates();
      setRates(res.rates);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch gold rates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialData) {
      fetchRates();
    }
  }, [initialData, fetchRates]);

  const updateRates = useCallback(
    async (input: UpdateGoldRateInput) => {
      setLoading(true);
      setError(null);
      try {
        const res = await updateGoldRates(input);
        setRates(res.rates);
        return res.rates;
      } catch (err: any) {
        const msg = err?.message || "Failed to update gold rates";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const patchEntry = useCallback(
    async (input: PatchGoldRateInput) => {
      setLoading(true);
      setError(null);
      try {
        const res = await patchGoldRate(input);
        setRates(res.rates);
        return res.rates;
      } catch (err: any) {
        const msg = err?.message || "Failed to edit rate entry";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const removeEntry = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await deleteGoldRate(id);
        setRates(res.rates);
        return res.rates;
      } catch (err: any) {
        const msg = err?.message || "Failed to delete rate entry";
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    rates,
    loading,
    error,
    refetch: fetchRates,
    updateRates,
    patchEntry,
    removeEntry,
  };
}

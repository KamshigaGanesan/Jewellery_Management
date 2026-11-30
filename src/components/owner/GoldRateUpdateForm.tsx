"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { getGoldRates, updateGoldRates } from "@/services/goldRateService";

type GoldRateSummary = {
  recordedOn: string | null;
  gold22k: number | null;
  gold24k: number | null;
};

const today = new Date().toISOString().slice(0, 10);

export function GoldRateUpdateForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("Enter today’s rates and save.");
  const [rates, setRates] = useState<GoldRateSummary>({
    recordedOn: today,
    gold22k: null,
    gold24k: null,
  });

  useEffect(() => {
    let isSubscribed = true;

    async function load() {
      try {
        const data = await getGoldRates();
        if (isSubscribed) {
          setRates((current) => ({
            recordedOn: current.recordedOn || today,
            gold22k: data.rates?.gold22k ?? current.gold22k,
            gold24k: data.rates?.gold24k ?? current.gold24k,
          }));
        }
      } catch {
        if (isSubscribed) setStatus("Could not load current rates.");
      } finally {
        if (isSubscribed) setLoading(false);
      }
    }

    load();
    return () => {
      isSubscribed = false;
    };
  }, []);

  const submit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setSaving(true);
      setStatus("Saving rates...");

      try {
        await updateGoldRates({
          date: rates.recordedOn || today,
          gold22k: Number(rates.gold22k),
          gold24k: Number(rates.gold24k),
          updatedBy: "Owner",
        });
        setStatus("Gold rates updated.");
        router.refresh();
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Unable to update rates.");
      } finally {
        setSaving(false);
      }
    },
    [rates.recordedOn, rates.gold22k, rates.gold24k, router]
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-text-muted)]">Effective Date</span>
          <input
            type="date"
            required
            value={rates.recordedOn || today}
            onChange={(event) => setRates((current) => ({ ...current, recordedOn: event.target.value }))}
            className="w-full rounded-2xl border border-gold/15 bg-white/85 px-4 py-3 text-[#2b1c15] outline-none focus:border-gold"
            disabled={loading}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-text-muted)]">22K gold rate (per g)</span>
          <input
            type="number"
            min={1}
            required
            value={rates.gold22k ?? ""}
            onChange={(event) => setRates((current) => ({ ...current, gold22k: Number(event.target.value) }))}
            className="w-full rounded-2xl border border-gold/15 bg-white/85 px-4 py-3 text-[#2b1c15] outline-none focus:border-gold"
            placeholder="Enter 22K rate"
            disabled={loading}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-text-muted)]">24K gold rate (per g)</span>
          <input
            type="number"
            min={1}
            required
            value={rates.gold24k ?? ""}
            onChange={(event) => setRates((current) => ({ ...current, gold24k: Number(event.target.value) }))}
            className="w-full rounded-2xl border border-gold/15 bg-white/85 px-4 py-3 text-[#2b1c15] outline-none focus:border-gold"
            placeholder="Enter 24K rate"
            disabled={loading}
          />
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--color-text-muted)]">Rates save directly to MongoDB and refresh the site automatically.</p>
        <button type="submit" disabled={saving} className="btn-gold inline-flex items-center gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Rates"}
        </button>
      </div>

      <p className="text-sm text-[var(--color-text-muted)]">{status}</p>
    </form>
  );
}

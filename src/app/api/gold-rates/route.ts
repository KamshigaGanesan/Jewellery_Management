import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { requireAdmin } from "@/lib/api-auth";
import { GoldRateModel } from "@/lib/models";
import { summarizeGoldRates } from "@/lib/commerce";
import { readAdminState, writeAdminState } from "@/lib/admin-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const singleRateSchema = z.object({
  type: z.enum(["22K", "24K"]),
  pricePerGram: z.coerce.number().positive(),
});

const goldRateSchema = z
  .object({
    recordedOn: z.string().min(8).optional(),
    updatedBy: z.string().optional(),
    rates: z.array(singleRateSchema).optional(),
    date: z.string().min(8).optional(),
    gold22k: z.coerce.number().positive().optional(),
    gold24k: z.coerce.number().positive().optional(),
  })
  .refine((value) => Boolean(value.rates?.length || (value.gold22k && value.gold24k)), {
    message: "Provide rates or legacy gold22k and gold24k values.",
  });

const patchSchema = z.object({
  id: z.string().min(1),
  pricePerGram: z.coerce.number().positive().optional(),
  recordedOn: z.string().min(8).optional(),
  updatedBy: z.string().optional(),
});

const deleteSchema = z.object({
  id: z.string().min(1),
});

async function loadRateSummary() {
  const rates = await GoldRateModel.find().sort({ recordedOn: -1, updatedAt: -1 }).limit(120).lean();
  return summarizeGoldRates(rates);
}

function refreshRatePages() {
  revalidatePath("/");
  revalidatePath("/gold-price");
  revalidatePath("/update-gold-rate");
}

export async function GET() {
  try {
    await connectToDatabase();
    const rates = await loadRateSummary();
    if (rates && rates.gold22k) {
      return NextResponse.json({ rates });
    }
  } catch {
    // Continue to fallback
  }

  const today = new Date().toISOString().slice(0, 10);
  let p22 = 45000;
  let p24 = 48875;
  try {
    const state = await readAdminState();
    if (state.goldPrice?.price22k) p22 = state.goldPrice.price22k;
    if (state.goldPrice?.price24k) p24 = state.goldPrice.price24k;
  } catch {
    // continue
  }

  const fallbackRates = {
    recordedOn: today,
    gold22k: p22,
    gold24k: p24,
    change22k: 0,
    change24k: 0,
    history: [
      { id: "mock-22k", type: "22K" as const, pricePerGram: p22, recordedOn: today },
      { id: "mock-24k", type: "24K" as const, pricePerGram: p24, recordedOn: today },
    ],
  };
  return NextResponse.json({ rates: fallbackRates });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const payload = goldRateSchema.parse(await request.json());
    const recordedOn = payload.recordedOn || payload.date || new Date().toISOString().slice(0, 10);
    const updatedBy = payload.updatedBy || "Admin";
    const rates =
      payload.rates || [
        { type: "22K" as const, pricePerGram: payload.gold22k as number },
        { type: "24K" as const, pricePerGram: payload.gold24k as number },
      ];
    await connectToDatabase();
    const savedRates = [];
    for (const rate of rates) {
      const previous = await GoldRateModel.findOne({ type: rate.type }).sort({ recordedOn: -1, updatedAt: -1 }).lean();
      const saved = await GoldRateModel.findOneAndUpdate(
        { recordedOn, type: rate.type },
        {
          type: rate.type,
          pricePerGram: rate.pricePerGram,
          recordedOn,
          updatedBy,
          previousPricePerGram: previous?.pricePerGram ?? null,
          changeDirection:
            typeof previous?.pricePerGram === "number"
              ? rate.pricePerGram > previous.pricePerGram
                ? "up"
                : rate.pricePerGram < previous.pricePerGram
                  ? "down"
                  : "same"
              : "same",
        },
        { new: true, upsert: true },
      );
      savedRates.push(saved);
    }
    if (!savedRates.length) {
      return NextResponse.json({ error: "No rates updated" }, { status: 400 });
    }

    try {
      const state = await readAdminState();
      const p22k = rates.find((r) => r.type === "22K")?.pricePerGram;
      const p24k = rates.find((r) => r.type === "24K")?.pricePerGram;
      state.goldPrice = {
        price22k: p22k ?? state.goldPrice?.price22k ?? 0,
        price24k: p24k ?? state.goldPrice?.price24k ?? 0,
        note: `Updated on ${recordedOn} by ${updatedBy}`,
      };
      await writeAdminState(state);
    } catch {
      // Continue even if local json write encounters issues
    }

    const ratesSummary = await loadRateSummary();
    refreshRatePages();
    return NextResponse.json({ rates: ratesSummary });
  } catch {
    return NextResponse.json({ error: "Unable to update gold rate" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const payload = patchSchema.parse(await request.json());
    await connectToDatabase();

    const existing = await GoldRateModel.findById(payload.id);
    if (!existing) {
      return NextResponse.json({ error: "Rate entry not found" }, { status: 404 });
    }

    const updateData = {
      ...(typeof payload.pricePerGram === "number" ? { pricePerGram: payload.pricePerGram } : {}),
      ...(payload.recordedOn ? { recordedOn: payload.recordedOn } : {}),
      ...(payload.updatedBy ? { updatedBy: payload.updatedBy } : {}),
    };

    await GoldRateModel.findByIdAndUpdate(payload.id, updateData, { new: true });
    const ratesSummary = await loadRateSummary();
    refreshRatePages();
    return NextResponse.json({ rates: ratesSummary });
  } catch {
    return NextResponse.json({ error: "Unable to edit gold rate entry" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const payload = deleteSchema.parse(await request.json());
    await connectToDatabase();
    const deleted = await GoldRateModel.findByIdAndDelete(payload.id);
    if (!deleted) {
      return NextResponse.json({ error: "Rate entry not found" }, { status: 404 });
    }
    const ratesSummary = await loadRateSummary();
    refreshRatePages();
    return NextResponse.json({ rates: ratesSummary });
  } catch {
    return NextResponse.json({ error: "Unable to delete gold rate entry" }, { status: 500 });
  }
}

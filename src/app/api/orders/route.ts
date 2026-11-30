import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { requireAuth } from "@/lib/api-auth";
import { OrderModel } from "@/lib/models";

const orderItemSchema = z.object({
  product: z.string(),
  qty: z.number().int().positive(),
  price: z.number().positive(),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  total: z.number().positive(),
});

export async function GET() {
  const auth = await requireAuth();
  if (auth.error || !auth.user) {
    return auth.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const filter = auth.user.role === "admin" ? {} : { user: auth.user.id };
  const orders = await OrderModel.find(filter)
    .populate("items.product", "name imageUrl estimatedPrice goldPurity")
    .sort({ createdAt: -1 });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error || !auth.user) {
    return auth.error ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = createOrderSchema.parse(await request.json());
    await connectToDatabase();

    const order = await OrderModel.create({
      user: auth.user.id,
      items: payload.items,
      total: payload.total,
      status: "pending",
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to create order" }, { status: 500 });
  }
}

import { api } from "./api";

export type OrderItemInput = {
  product: string;
  qty: number;
  price: number;
};

export type CreateOrderInput = {
  items: OrderItemInput[];
  total: number;
};

export type OrderResponse = {
  _id: string;
  user: string;
  items: Array<{ product: any; qty: number; price: number }>;
  total: number;
  status: "pending" | "processing" | "completed" | "cancelled";
  createdAt: string;
};

export async function getOrders() {
  return api.get<{ orders: OrderResponse[] }>("/api/orders");
}

export async function getOrderById(id: string) {
  return api.get<{ order: OrderResponse }>(`/api/orders/${id}`);
}

export async function createOrder(input: CreateOrderInput) {
  return api.post<{ order: OrderResponse }>("/api/orders", input);
}

export async function updateOrderStatus(id: string, status: OrderResponse["status"]) {
  return api.patch<{ order: OrderResponse }>(`/api/orders/${id}`, { status });
}

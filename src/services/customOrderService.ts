import { api } from "./api";

export type CustomOrderResponse = {
  _id: string;
  customerName: string;
  email: string;
  phone: string;
  budget: number;
  goldType: "22K" | "24K" | "Silver";
  description: string;
  notes?: string;
  inspirationImage: string;
  status: "new" | "reviewing" | "quoted" | "approved" | "rejected";
  quotationAmount?: number;
  createdAt: string;
};

export async function getCustomOrders() {
  return api.get<{ orders: CustomOrderResponse[] }>("/api/custom-orders");
}

export async function createCustomOrder(formData: FormData) {
  return api.post<{ customOrder: CustomOrderResponse }>("/api/custom-orders", formData);
}

export async function updateCustomOrderStatus(
  id: string,
  updates: {
    status?: CustomOrderResponse["status"];
    quotationAmount?: number;
    notes?: string;
  }
) {
  return api.patch<{ order: CustomOrderResponse }>("/api/custom-orders", { id, ...updates });
}

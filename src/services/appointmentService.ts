import { api } from "./api";

export type AppointmentInput = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  mode: "showroom" | "video-call";
  occasion?: string;
  notes?: string;
};

export type AppointmentResponse = AppointmentInput & {
  _id: string;
  status: "pending" | "approved" | "completed" | "cancelled";
  createdAt: string;
};

export async function getAppointments() {
  return api.get<{ appointments: AppointmentResponse[] }>("/api/appointments");
}

export async function createAppointment(input: AppointmentInput) {
  return api.post<{ appointment: AppointmentResponse }>("/api/appointments", input);
}

export async function updateAppointmentStatus(id: string, status: AppointmentResponse["status"]) {
  return api.patch<{ appointment: AppointmentResponse }>("/api/appointments", { id, status });
}

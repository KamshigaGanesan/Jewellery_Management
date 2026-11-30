import { api } from "./api";

export type UserProfile = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  phone?: string;
  isBlocked?: boolean;
  createdAt?: string;
};

export async function getUsers() {
  return api.get<{ users: UserProfile[] }>("/api/admin/users");
}

export async function getUserById(id: string) {
  return api.get<{ user: UserProfile }>(`/api/users/${id}`);
}

export async function updateUser(id: string, updates: Partial<UserProfile>) {
  return api.patch<{ user: UserProfile }>(`/api/users/${id}`, updates);
}

export async function updateUserAdminState(userId: string, updates: { isBlocked?: boolean; role?: "admin" | "customer" }) {
  return api.patch<{ user: UserProfile }>("/api/admin/users", { userId, ...updates });
}

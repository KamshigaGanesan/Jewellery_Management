import { api } from "./api";

export type LoginInput = {
  email: string;
  password?: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password?: string;
  phone?: string;
};

export type AuthUserResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    role: "admin" | "customer";
    phone?: string;
  };
};

export async function login(input: LoginInput) {
  return api.post<AuthUserResponse>("/api/auth/login", input);
}

export async function adminLogin(input: LoginInput) {
  return api.post<AuthUserResponse>("/api/admin/login", input);
}

export async function register(input: RegisterInput) {
  return api.post<AuthUserResponse>("/api/auth/register", input);
}

export async function getCurrentUser() {
  return api.get<AuthUserResponse>("/api/auth/me");
}

export async function logout() {
  return api.post<{ ok: boolean }>("/api/auth/logout");
}

export async function adminLogout() {
  return api.post<{ ok: boolean }>("/api/admin/logout");
}

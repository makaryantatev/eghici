import type { Product } from "../types.ts";
import { getToken, setToken, removeToken } from "./auth";

const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

const USER_KEY = "eghici_user";

export type User = {
  id: number;
  email: string;
  name: string | null;
  role: string; // "CUSTOMER" | "ADMIN"
};

// Ընդհանուր հարցում դեպի սերվեր։ Սխալի դեպքում նետում է Error՝ սերվերի հաղորդագրությամբ։
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  // FormData-ի (նկարների վերբեռնում) դեպքում Content-Type-ը բրաուզերն է դնում ինքը
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // պատասխանը JSON չէ (օր. դատարկ պատասխան DELETE-ից)
  }

  if (!res.ok) {
    const message =
      data?.error ??
      data?.message ??
      (Array.isArray(data?.errors) ? data.errors[0]?.message : null) ??
      "Սխալ է տեղի ունեցել";
    throw new Error(message);
  }

  return data as T;
}

// Նույնը, բայց ավելացնում է token-ը։ Օգտագործեք ադմինի և պաշտպանված route-երի համար։
export function authRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return request<T>(path, { ...options, headers });
}

export async function login(email: string, password: string): Promise<User> {
  const data = await request<{ token: string; user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<User> {
  await request<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  // Գրանցումից հետո անմիջապես մուտք ենք գործում
  return login(email, password);
}

export function logout() {
  removeToken();
  localStorage.removeItem(USER_KEY);
}

export function getUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function isAdmin(): boolean {
  return getUser()?.role === "ADMIN";
}


export type CartItem = {
  id: number;
  productId: number;
  variantId: number;
  quantity: number;
  product: Product;
  variant: { id: number; color: string | null; size: string | null; stock: number } | null;
};

export function getCart() {
  return authRequest<CartItem[]>("/api/cart");
}

export function addToCart(variantId: number, quantity = 1) {
  return authRequest("/api/cart", {
    method: "POST",
    body: JSON.stringify({ variantId, quantity }),
  });
}

export function updateCartQuantity(cartItemId: number, quantity: number) {
  return authRequest(`/api/cart/${cartItemId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function removeFromCart(cartItemId: number) {
  return authRequest(`/api/cart/${cartItemId}`, { method: "DELETE" });
}

export function clearCart() {
  return authRequest("/api/cart", { method: "DELETE" });
}

export type FavouriteItem = {
  id: number;
  userId: number;
  productId: number;
  product: Product;
};

export function getFavourites() {
  return authRequest<FavouriteItem[]>("/api/favourites");
}

export function addFavourite(productId: number) {
  return authRequest(`/api/favourites/${productId}`, { method: "POST" });
}

export function removeFavourite(productId: number) {
  return authRequest(`/api/favourites/${productId}`, { method: "DELETE" });
}
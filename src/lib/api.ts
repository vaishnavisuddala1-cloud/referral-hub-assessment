import Cookies from "js-cookie";

export const API_BASE = "https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api";
export const TOKEN_KEY = "jwt_token";

export const getToken = () => Cookies.get(TOKEN_KEY);
export const setToken = (t: string) => Cookies.set(TOKEN_KEY, t, { expires: 7, sameSite: "lax" ,path:"/",});
export const clearToken = () => Cookies.remove(TOKEN_KEY,{path:"/"});

async function handle(res: Response) {
  let body: any = null;
  try {
    body = await res.json();
  } catch {}
  if (!res.ok) {
    const msg = body?.message || body?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body;
}

export async function signin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handle(res);
}

export async function fetchReferrals(params: { search?: string; sort?: "asc" | "desc"; id?: string } = {}) {
  const token = getToken();
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.sort) qs.set("sort", params.sort);
  if (params.id) qs.set("id", params.id);
  const url = `${API_BASE}/referrals${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token ?? ""}` },
  });
  return handle(res);
}

export function formatDate(value: string | number | Date) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}/${m}/${day}`;
}

export function formatUSD(value: number | string) {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

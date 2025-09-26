// Simple API helper used across client pages to talk to the Express backend
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000"

export function getToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem("token") || localStorage.getItem("authToken") || ""
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }
  if (token) headers["Authorization"] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res
}

export async function signup(data: any) {
  const res = await apiFetch("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  })
  return res.json()
}

export async function login(email: string, password: string) {
  const res = await apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
  return res.json() as Promise<{ token: string; user: any }>
}
export const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

// Design preview only: fake OTP login, sample data, and writes that pretend to succeed.
// Must be off (false or removed) in production.
export const MOCK_AUTH = process.env.NEXT_PUBLIC_MOCK_AUTH === "true";
export const MOCK_USER_KEY = "srishti_mock_user";
export const SESSION_EVENT = "srishti:session-expired";

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

const TOKEN = "srishti_token";
const EXPIRES = "srishti_token_exp";

export const tokenStore = {
  get: (): string | null => {
    if (typeof window === "undefined") return null;
    const exp = Number(localStorage.getItem(EXPIRES));
    if (exp && Date.now() > exp) { localStorage.removeItem(TOKEN); localStorage.removeItem(EXPIRES); return null; }
    return localStorage.getItem(TOKEN);
  },
  set: (t: string, expiresInSeconds?: number) => {
    localStorage.setItem(TOKEN, t);
    if (expiresInSeconds) localStorage.setItem(EXPIRES, String(Date.now() + expiresInSeconds * 1000));
    else localStorage.removeItem(EXPIRES);
  },
  clear: () => { localStorage.removeItem(TOKEN); localStorage.removeItem(EXPIRES); },
};

export async function api<T = unknown>(path: string, opts: RequestInit = {}): Promise<T> {
  if (MOCK_AUTH && (opts.method ?? "GET") !== "GET") return {} as T;

  const isPublicOtpRequest = path.startsWith("/auth/otp/");
  const token = isPublicOtpRequest ? null : tokenStore.get();
  const headers = new Headers(opts.headers);
  if (!(opts.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
  if (isPublicOtpRequest) headers.delete("Authorization");
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers,
  });
  const body = res.status === 204 ? null : await res.json().catch(() => null);

    if (!res.ok) {
    // A 401 while logged in means the token expired. Clear it and tell the app.
    if (res.status === 401 && token) { tokenStore.clear(); window.dispatchEvent(new Event(SESSION_EVENT)); }
    // The API sends { error: "Bad Request", message: "field: text, field2: text" }
    const raw = [body?.message, body?.error, body?.detail].find(v => typeof v === "string" && v) as string | undefined;
    const parts = raw ? raw.split(/,\s+(?=[A-Za-z_][\w.\[\]]*:\s)/) : [];
    const fields: Record<string, string> = {};
    for (const p of parts) { const m = p.match(/^([A-Za-z_][\w.\[\]]*):\s(.+)$/); if (m) fields[m[1]] = m[2]; }
    const parsed = parts.length > 0 && Object.keys(fields).length === parts.length;
    throw new ApiError(res.status, parsed ? Object.values(fields).join(" ") : raw ?? "Something went wrong. Please try again.", parsed ? fields : body?.fieldErrors);
  }
  return body as T;
}

// Handles a plain array, { results }, or a Spring page { content }
export const listOf = <T,>(d: unknown): T[] => {
  if (Array.isArray(d)) return d;
  const o = d as { results?: T[]; content?: T[] } | null;
  return o?.content ?? o?.results ?? [];
};
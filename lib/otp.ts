import { api, ApiError, MOCK_AUTH, MOCK_USER_KEY } from "./api";
import type { User } from "./auth";

export interface AuthResponse {
  accessToken: string; tokenType: string; expiresInSeconds: number; userId: number; name: string; role: string;
}
export interface PhoneCheck { phone: string; isExistingUser?: boolean; action?: "LOGIN" | "SIGNUP" | "ACCOUNT_DELETED"; message?: string }

const post = <T,>(path: string, body: unknown) => api<T>(path, { method: "POST", body: JSON.stringify(body) });

// ---------- Preview mode (no backend) ----------
const wait = (ms = 450) => new Promise(r => setTimeout(r, ms));
const MOCK_CODE = "123456";
let draft: { name: string; email: string } | null = null;

function mockVerify(phone: string, otp: string, signup: boolean): AuthResponse {
  if (otp !== MOCK_CODE) throw new ApiError(400, "Invalid or expired OTP");
  const saved = JSON.parse(localStorage.getItem(MOCK_USER_KEY) ?? "null") as User | null;
  const user: User = signup && draft
    ? { id: 12, name: draft.name, email: draft.email, phone, role: "PATIENT", profileCompleted: true, active: true }
    : saved && saved.phone === phone
      ? saved
      : { id: 12, name: "Test Patient", email: "patient@example.com", phone, role: "PATIENT", profileCompleted: true, active: true };
  localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
  return { accessToken: "mock", tokenType: "Bearer", expiresInSeconds: 3600, userId: Number(user.id), name: user.name, role: user.role };
}

// ---------- Real API ----------
export async function checkPhone(phone: string): Promise<PhoneCheck> {
  if (MOCK_AUTH) {
    await wait();
    const isExistingUser = !phone.endsWith("0");
    return { phone, isExistingUser, action: isExistingUser ? "LOGIN" : "SIGNUP" };
  }
  return post<PhoneCheck>("/auth/otp/check-phone", { phone });
}

export async function requestLoginOtp(phone: string) {
  if (MOCK_AUTH) { await wait(); return; }
  await post("/auth/otp/login/request", { phone });
}

export async function requestSignupOtp(b: { phone: string; name: string; email?: string }) {
  if (MOCK_AUTH) { await wait(); draft = { name: b.name, email: b.email ?? "" }; return; }
  await post("/auth/otp/signup/request", b);
}

export async function verifyLoginOtp(phone: string, otp: string): Promise<AuthResponse> {
  if (MOCK_AUTH) { await wait(); return mockVerify(phone, otp, false); }
  return post<AuthResponse>("/auth/otp/login/verify", { phone, otp });
}

export async function verifySignupOtp(b: { phone: string; otp: string; name: string; email?: string }): Promise<AuthResponse> {
  if (MOCK_AUTH) { await wait(); return mockVerify(b.phone, b.otp, true); }
  return post<AuthResponse>("/auth/otp/signup/verify", b);
}

export async function completeProfile(b: { name: string; email: string; phone: string }): Promise<User> {
  if (MOCK_AUTH) {
    await wait();
    const saved = JSON.parse(localStorage.getItem(MOCK_USER_KEY) ?? "{}") as User;
    const user = { ...saved, ...b, profileCompleted: true };
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
    return user;
  }
  const u = await api<User>("/users/me/complete", { method: "PUT", body: JSON.stringify(b) });
  return { ...u, email: u.email ?? "", phone: u.phone ?? "" };
}
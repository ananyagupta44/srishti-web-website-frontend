"use client";
import { createContext, useContext, useCallback, useEffect, useState } from "react";
import { api, tokenStore, MOCK_AUTH, MOCK_USER_KEY, SESSION_EVENT } from "./api";
import type { AuthResponse } from "./otp";

export type Role = "ADMIN" | "DOCTOR" | "RECEPTION" | "PATIENT";
export interface User {
  id: number | string; name: string; email: string; phone?: string; role: Role;
  departmentId?: number | null; departmentName?: string | null;
  dateOfBirth?: string | null; gender?: string | null;
  profileCompleted?: boolean; active?: boolean; createdAt?: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  signIn: (auth: AuthResponse) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (u: User) => void;
}
const Ctx = createContext<AuthCtx | null>(null);

const normalize = (u: User): User => ({ ...u, email: u.email ?? "", phone: u.phone ?? "" });

function readMockUser(): User {
  try { const u = JSON.parse(localStorage.getItem(MOCK_USER_KEY) ?? "null"); if (u) return u; } catch {}
  return { id: 1, name: "Test Patient", email: "patient@example.com", phone: "+919876543210", role: "PATIENT", profileCompleted: true, active: true };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function currentUser() {
      if (!tokenStore.get()) return null;
      return MOCK_AUTH ? readMockUser() : normalize(await api<User>("/users/me"));
    }
    currentUser()
      .then(me => { if (active) setUser(me); })
      .catch(() => { if (active) tokenStore.clear(); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // The token lasts one hour. When the API rejects it, api() clears it and fires this event.
  useEffect(() => {
    const expired = () => setUser(null);
    window.addEventListener(SESSION_EVENT, expired);
    return () => window.removeEventListener(SESSION_EVENT, expired);
  }, []);

  const signIn = useCallback(async (auth: AuthResponse) => {
    tokenStore.set(auth.accessToken, auth.expiresInSeconds);
    try {
      const me = MOCK_AUTH ? readMockUser() : normalize(await api<User>("/users/me"));
      setUser(me);
      return me;
    } catch (error) {
      tokenStore.clear();
      setUser(null);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    tokenStore.clear();
    if (MOCK_AUTH) localStorage.removeItem(MOCK_USER_KEY);
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading, signIn, logout, updateUser: setUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
};

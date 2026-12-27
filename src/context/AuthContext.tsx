"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import { getFirebaseAuth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import type { GroceryStore, SavedAddress, User, UserRole } from "@/types";

interface LoginResult {
  ok: boolean;
  user?: User;
  error?: string;
}

interface RegisterInput {
  name: string;
  email: string;
  photoUrl: string;
  password: string;
  role: "manager" | "customer";
  storeName?: string;
}

interface AuthContextValue {
  user: User | null;
  users: User[];
  stores: GroceryStore[];
  isAuthReady: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  loginWithGoogle: (preferredRole?: "customer" | "manager") => Promise<LoginResult>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (
    updates: Partial<
      Pick<User, "name" | "phone" | "address" | "savedAddresses" | "photoUrl" | "storeName">
    >
  ) => void;
  saveAddresses: (
    addresses: SavedAddress[]
  ) => Promise<{ ok: boolean; error?: string; user?: User }>;
  toggleManagerStatus: (managerId: string) => void;
  getDashboardPath: (role?: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_USER_KEY = "gb_active_user_v1";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [stores, setStores] = useState<GroceryStore[]>([]);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const persistUserCache = (nextUser: User | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {}
  };

  const refreshStores = useCallback(async () => {
    try {
      const res = await apiFetch<{ success?: boolean; stores?: GroceryStore[] }>(
        "/api/stores",
        { skipAuth: true }
      );
      if (res.ok && Array.isArray(res.data.stores) && res.data.stores.length > 0) {
        setStores(res.data.stores);
      }
    } catch {}
  }, []);

  const refreshManagers = useCallback(async (tokenOverride?: string) => {
    try {
      const res = await apiFetch<{ success?: boolean; managers?: User[] }>(
        "/api/admin/managers",
        { token: tokenOverride }
      );
      if (res.ok && Array.isArray(res.data.managers)) {
        setUsers((prev) => {
          const nonManagers = prev.filter((u) => u.role !== "manager");
          return [...nonManagers, ...res.data.managers!];
        });
      }
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      void refreshStores();
      const token = getStoredToken();

      if (!token) {
        try {
          const cached = localStorage.getItem(STORAGE_USER_KEY);
          if (cached && active) {
            // Clear stale mock session without JWT so auth stays consistent
            localStorage.removeItem(STORAGE_USER_KEY);
          }
        } catch {}
        if (active) setIsAuthReady(true);
        return;
      }

      try {
        const res = await apiFetch<{ success?: boolean; user?: User }>(
          "/api/auth/me",
          { token }
        );
        if (res.ok && res.data.user && active) {
          persistUserCache(res.data.user);
          if (res.data.user.role === "admin") {
            void refreshManagers(token);
          }
        } else if (res.status === 401 && active) {
          setStoredToken(null);
          persistUserCache(null);
        }
      } catch {
        // Keep cached user on temporary network drop so reloads don't kick users out
        try {
          const cached = localStorage.getItem(STORAGE_USER_KEY);
          if (cached && active) {
            setUser(JSON.parse(cached) as User);
          }
        } catch {}
      } finally {
        if (active) setIsAuthReady(true);
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [refreshStores, refreshManagers]);

  const getDashboardPath = (role?: UserRole): string => {
    const activeRole = role ?? user?.role;
    if (activeRole === "admin") return "/dashboard/admin";
    if (activeRole === "manager") return "/dashboard/manager";
    return "/dashboard/customer";
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const res = await apiFetch<{
        success?: boolean;
        token?: string;
        user?: User;
        message?: string;
      }>("/api/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok || !res.data.token || !res.data.user) {
        return {
          ok: false,
          error: res.data.message || "Invalid email or password.",
        };
      }

      setStoredToken(res.data.token);
      persistUserCache(res.data.user);
      if (res.data.user.role === "admin") {
        void refreshManagers(res.data.token);
      }
      void refreshStores();
      return { ok: true, user: res.data.user };
    } catch {
      return {
        ok: false,
        error: "Unable to reach the authentication server. Please try again.",
      };
    }
  };

  const loginWithGoogle = async (
    preferredRole: "customer" | "manager" = "customer"
  ): Promise<LoginResult> => {
    try {
      if (!isFirebaseConfigured()) {
        return {
          ok: false,
          error: "Google sign-in is not configured in this environment.",
        };
      }

      const auth = getFirebaseAuth();
      const credential = await signInWithPopup(auth, googleProvider);
      const fbUser = credential.user;

      if (!fbUser.email) {
        return {
          ok: false,
          error: "Google account did not return an email address.",
        };
      }

      const res = await apiFetch<{
        success?: boolean;
        token?: string;
        user?: User;
        message?: string;
      }>("/api/auth/google", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          email: fbUser.email,
          name: fbUser.displayName || fbUser.email.split("@")[0],
          photoUrl: fbUser.photoURL || undefined,
          role: preferredRole,
        }),
      });

      if (!res.ok || !res.data.token || !res.data.user) {
        return { ok: false, error: res.data.message || "Google sign-in failed." };
      }

      setStoredToken(res.data.token);
      persistUserCache(res.data.user);
      if (res.data.user.role === "admin") {
        void refreshManagers(res.data.token);
      }
      void refreshStores();
      return { ok: true, user: res.data.user };
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        return { ok: false, error: "Google sign-in popup was closed." };
      }
      if (code === "auth/operation-not-allowed") {
        return {
          ok: false,
          error: "Enable Google Sign-In inside Firebase Console > Authentication > Sign-in method.",
        };
      }
      if (code === "auth/unauthorized-domain") {
        return {
          ok: false,
          error: "Add this domain to Firebase Console > Authentication > Settings > Authorized domains.",
        };
      }
      return {
        ok: false,
        error: "Could not complete Google sign-in. Please try again.",
      };
    }
  };

  const register = async (
    input: RegisterInput
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await apiFetch<{ success?: boolean; message?: string }>(
        "/api/auth/register",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            name: input.name.trim(),
            email: input.email.trim(),
            photoUrl: input.photoUrl.trim(),
            password: input.password,
            role: input.role,
            storeName: input.storeName?.trim() || undefined,
          }),
        }
      );

      if (!res.ok) {
        return { ok: false, error: res.data.message || "Registration failed." };
      }

      void refreshStores();
      return { ok: true };
    } catch {
      return { ok: false, error: "Unable to reach the registration server." };
    }
  };

  const logout = () => {
    setStoredToken(null);
    persistUserCache(null);
  };

  const updateProfile = (
    updates: Partial<
      Pick<User, "name" | "phone" | "address" | "savedAddresses" | "photoUrl" | "storeName">
    >
  ) => {
    if (!user) return;
    const optimistic: User = { ...user, ...updates };
    persistUserCache(optimistic);
    setUsers((prev) => prev.map((u) => (u.id === user.id ? optimistic : u)));

    void apiFetch<{ success?: boolean; user?: User }>("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(updates),
    }).then((res) => {
      if (res.ok && res.data.user) {
        persistUserCache(res.data.user);
        setUsers((prev) =>
          prev.map((u) => (u.id === res.data.user!.id ? res.data.user! : u))
        );
        void refreshStores();
      }
    });
  };

  const saveAddresses = async (
    addresses: SavedAddress[]
  ): Promise<{ ok: boolean; error?: string; user?: User }> => {
    if (!user) return { ok: false, error: "Please sign in first." };
    try {
      const res = await apiFetch<{
        success?: boolean;
        user?: User;
        message?: string;
      }>("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ savedAddresses: addresses.slice(0, 3) }),
      });

      if (!res.ok || !res.data.user) {
        return {
          ok: false,
          error: res.data.message || "Could not save delivery address.",
        };
      }

      persistUserCache(res.data.user);
      setUsers((prev) =>
        prev.map((u) => (u.id === res.data.user!.id ? res.data.user! : u))
      );
      return { ok: true, user: res.data.user };
    } catch {
      return { ok: false, error: "Unable to save address right now." };
    }
  };

  const toggleManagerStatus = (managerId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === managerId ? { ...u, isActive: !u.isActive } : u))
    );

    void apiFetch<{
      success?: boolean;
      manager?: User;
      store?: GroceryStore | null;
    }>(`/api/admin/managers/${managerId}/toggle`, {
      method: "PATCH",
    }).then((res) => {
      if (res.ok && res.data.manager) {
        setUsers((prev) =>
          prev.map((u) => (u.id === managerId ? res.data.manager! : u))
        );
      }
      if (res.ok && res.data.store) {
        setStores((prev) =>
          prev.map((s) => (s.id === res.data.store!.id ? res.data.store! : s))
        );
      }
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        stores,
        isAuthReady,
        login,
        loginWithGoogle,
        register,
        logout,
        updateProfile,
        saveAddresses,
        toggleManagerStatus,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

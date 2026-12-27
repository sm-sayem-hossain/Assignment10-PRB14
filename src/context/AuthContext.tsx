"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_USERS, GROCERY_STORES } from "@/data/groceries";
import type { GroceryStore, User, UserRole } from "@/types";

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

interface StoredCredential {
  email: string;
  password: string;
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
  updateProfile: (updates: Partial<Pick<User, "name" | "phone" | "address" | "photoUrl" | "storeName">>) => void;
  toggleManagerStatus: (managerId: string) => void;
  getDashboardPath: (role?: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_USER_KEY = "gb_active_user_v1";
const STORAGE_USERS_LIST_KEY = "gb_users_list_v1";
const STORAGE_STORES_KEY = "gb_stores_list_v1";
const STORAGE_PASSWORDS_KEY = "gb_user_creds_v1";

const DEFAULT_PASSWORDS: StoredCredential[] = [
  { email: "admin@greenbasket.com", password: "Password1" },
  { email: "manager@greenbasket.com", password: "Password1" },
  { email: "nadia@artisanpantry.com", password: "Password1" },
  { email: "farhan@coastalfresh.com", password: "Password1" },
  { email: "sadia@dhakahearth.com", password: "Password1" },
  { email: "customer@greenbasket.com", password: "Password1" },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [stores, setStores] = useState<GroceryStore[]>(GROCERY_STORES);
  const [credentials, setCredentials] = useState<StoredCredential[]>(DEFAULT_PASSWORDS);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedUsers = localStorage.getItem(STORAGE_USERS_LIST_KEY);
        const savedStores = localStorage.getItem(STORAGE_STORES_KEY);
        const savedCreds = localStorage.getItem(STORAGE_PASSWORDS_KEY);
        const savedActive = localStorage.getItem(STORAGE_USER_KEY);

        if (savedUsers) setUsers(JSON.parse(savedUsers));
        if (savedStores) setStores(JSON.parse(savedStores));
        if (savedCreds) setCredentials(JSON.parse(savedCreds));
        if (savedActive) {
          const parsed = JSON.parse(savedActive) as User;
          setUser(parsed);
        }
      } catch {
        // Fall back to initial data if storage is unavailable
      } finally {
        setIsAuthReady(true);
      }
    });
  }, []);

  const persistUsers = (nextUsers: User[]) => {
    setUsers(nextUsers);
    try {
      localStorage.setItem(STORAGE_USERS_LIST_KEY, JSON.stringify(nextUsers));
    } catch {}
  };

  const persistStores = (nextStores: GroceryStore[]) => {
    setStores(nextStores);
    try {
      localStorage.setItem(STORAGE_STORES_KEY, JSON.stringify(nextStores));
    } catch {}
  };

  const persistActiveUser = (nextUser: User | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    } catch {}
  };

  const getDashboardPath = (role?: UserRole): string => {
    const activeRole = role ?? user?.role;
    if (activeRole === "admin") return "/dashboard/admin";
    if (activeRole === "manager") return "/dashboard/manager";
    return "/dashboard/customer";
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const matchedUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matchedUser) {
      return { ok: false, error: "No account found with this email address." };
    }

    const matchedCred = credentials.find(
      (c) => c.email.toLowerCase() === normalizedEmail
    );
    if (matchedCred && matchedCred.password !== password) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }

    if (!matchedUser.isActive) {
      return {
        ok: false,
        error: "This store manager account is currently deactivated by Admin.",
      };
    }

    persistActiveUser(matchedUser);
    return { ok: true, user: matchedUser };
  };

  const loginWithGoogle = async (
    preferredRole: "customer" | "manager" = "customer"
  ): Promise<LoginResult> => {
    const fallbackUser =
      users.find((u) => u.role === preferredRole && u.isActive) ??
      users.find((u) => u.role === "customer") ??
      INITIAL_USERS[5];

    persistActiveUser(fallbackUser);
    return { ok: true, user: fallbackUser };
  };

  const register = async (
    input: RegisterInput
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const newId = `user-${Date.now()}`;
    let storeId: string | undefined;
    let storeName: string | undefined;

    if (input.role === "manager") {
      storeId = `store-${Date.now()}`;
      storeName = input.storeName?.trim() || `${input.name.split(" ")[0]}'s Fresh Market`;
      const newStore: GroceryStore = {
        id: storeId,
        name: storeName,
        slug: storeName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        tagline: "Independent neighborhood grocery partner",
        location: "Dhaka Metro",
        deliveryEta: "40–50 min",
        rating: 4.8,
        managerId: newId,
        managerName: input.name.trim(),
        isActive: true,
        coverImage:
          "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80",
      };
      persistStores([...stores, newStore]);
    }

    const newUser: User = {
      id: newId,
      name: input.name.trim(),
      email: normalizedEmail,
      photoUrl:
        input.photoUrl.trim() ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80",
      role: input.role,
      storeId,
      storeName,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const nextCreds = [
      ...credentials,
      { email: normalizedEmail, password: input.password },
    ];
    setCredentials(nextCreds);
    try {
      localStorage.setItem(STORAGE_PASSWORDS_KEY, JSON.stringify(nextCreds));
    } catch {}

    persistUsers([...users, newUser]);
    return { ok: true };
  };

  const logout = () => {
    persistActiveUser(null);
  };

  const updateProfile = (
    updates: Partial<Pick<User, "name" | "phone" | "address" | "photoUrl" | "storeName">>
  ) => {
    if (!user) return;
    const updatedUser: User = { ...user, ...updates };
    persistActiveUser(updatedUser);
    persistUsers(users.map((u) => (u.id === user.id ? updatedUser : u)));
    if (updatedUser.storeId && updates.storeName) {
      persistStores(
        stores.map((s) =>
          s.id === updatedUser.storeId ? { ...s, name: updates.storeName! } : s
        )
      );
    }
  };

  const toggleManagerStatus = (managerId: string) => {
    const target = users.find((u) => u.id === managerId);
    if (!target) return;
    const nextStatus = !target.isActive;
    persistUsers(
      users.map((u) => (u.id === managerId ? { ...u, isActive: nextStatus } : u))
    );
    if (target.storeId) {
      persistStores(
        stores.map((s) =>
          s.id === target.storeId ? { ...s, isActive: nextStatus } : s
        )
      );
    }
    if (user?.id === managerId && !nextStatus) {
      persistActiveUser(null);
    }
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

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useFeed } from "./FeedContext";
import type { User } from "@/types";
import { readStorage, writeStorage } from "@/lib/storage";

const STORAGE_KEY = "insta-clone-auth-user-id";

type RegisterPayload = {
  username: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
  website?: string;
};

type AuthContextValue = {
  user: User | null;
  isReady: boolean;
  loginById: (userId: string) => void;
  loginByUsername: (username: string) => boolean;
  registerUser: (payload: RegisterPayload) => User | null;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function sanitizeUsername(value: string) {
  return value.toLowerCase().replace(/\s+/g, "");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isReady: feedReady, addOrUpdateUser } = useFeed();
  const [userId, setUserId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!feedReady) return;

    const storedId = readStorage<string | null>(STORAGE_KEY, null);
    const candidateId =
      storedId && data.users.some((user) => user.id === storedId)
        ? storedId
        : data.users[0]?.id ?? null;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- safe to hydrate auth state from storage once
    setUserId(candidateId);
    setIsReady(true);
  }, [feedReady, data.users]);

  useEffect(() => {
    if (!isReady) return;
    if (userId) {
      writeStorage(STORAGE_KEY, userId);
    } else {
      writeStorage(STORAGE_KEY, "");
    }
  }, [userId, isReady]);

  const user = useMemo(
    () => data.users.find((candidate) => candidate.id === userId) ?? null,
    [data.users, userId]
  );

  const loginById = useCallback((nextId: string) => {
    setUserId(nextId);
  }, []);

  const loginByUsername = useCallback(
    (username: string) => {
      const normalized = sanitizeUsername(username);
      const found = data.users.find((candidate) => candidate.username === normalized);
      if (!found) return false;
      setUserId(found.id);
      return true;
    },
    [data.users]
  );

  const registerUser = useCallback(
    (payload: RegisterPayload) => {
      const username = sanitizeUsername(payload.username);
      if (!username || data.users.some((candidate) => candidate.username === username)) {
        return null;
      }

      const userId = crypto.randomUUID();
      const avatarUrl =
        payload.avatarUrl?.trim() ||
        `https://avatar.vercel.sh/${encodeURIComponent(username)}.svg?size=160&text=${encodeURIComponent(
          payload.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
        )}`;

      const newUser: User = {
        id: userId,
        username,
        name: payload.name.trim() || username,
        avatarUrl,
        bio: payload.bio ?? "",
        website: payload.website,
        stats: {
          posts: 0,
          followers: 0,
          following: 0,
        },
      };

      addOrUpdateUser(newUser);
      setUserId(userId);
      return newUser;
    },
    [addOrUpdateUser, data.users]
  );

  const logout = useCallback(() => {
    setUserId(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady: isReady && feedReady,
      loginById,
      loginByUsername,
      registerUser,
      logout,
    }),
    [user, isReady, feedReady, loginById, loginByUsername, registerUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

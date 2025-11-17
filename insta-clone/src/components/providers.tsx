'use client';

import { AuthProvider } from "@/context/AuthContext";
import { FeedProvider } from "@/context/FeedContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <FeedProvider>
      <AuthProvider>{children}</AuthProvider>
    </FeedProvider>
  );
}

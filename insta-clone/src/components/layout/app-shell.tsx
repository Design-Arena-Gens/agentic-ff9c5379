'use client';

import { usePathname } from "next/navigation";
import { clsx } from "clsx";

import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";
import { BottomNav } from "./bottom-nav";
import { Navbar } from "./navbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isReady: authReady } = useAuth();
  const { isReady: feedReady } = useFeed();

  const isAuthRoute = pathname.startsWith("/login");

  if (!authReady || !feedReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-sky-500" />
          <p className="text-sm tracking-wide uppercase text-zinc-500">
            Loading Instaverse
          </p>
        </div>
      </div>
    );
  }

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return (
    <div
      className={clsx(
        "relative min-h-screen bg-zinc-950 text-white antialiased",
        "pb-16 md:pb-0"
      )}
    >
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl gap-6 px-4 pb-20 pt-4 md:px-6 md:pb-16 md:pt-8">
        {children}
      </main>
      <BottomNav />
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/20 blur-[120px]" />
        <div className="absolute right-12 top-64 h-60 w-60 rounded-full bg-rose-500/20 blur-[140px]" />
      </div>
    </div>
  );
}

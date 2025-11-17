'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  Compass,
  Heart,
  Home,
  MessageCircle,
  PlaySquare,
  Search,
  SquarePlus,
} from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { IconButton } from "@/components/shared/icon-button";
import { useAuth } from "@/context/AuthContext";

const NAVIGATION = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/explore", icon: Compass, label: "Explore" },
  { href: "/reels", icon: PlaySquare, label: "Reels" },
  { href: "/messages", icon: MessageCircle, label: "Messages" },
  { href: "/create", icon: SquarePlus, label: "Create" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 hidden border-b border-white/5 bg-zinc-950/80 backdrop-blur md:block">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-6">
        <Link href="/" className="text-xl font-semibold tracking-tight text-white">
          Instaverse
        </Link>
        <label className="relative flex w-72 items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-500" />
          <input
            type="search"
            placeholder="Search"
            className="w-full rounded-full bg-zinc-900/70 py-2 pl-10 pr-4 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:ring-2 focus:ring-sky-500/60"
          />
        </label>
        <nav className="ml-auto flex items-center gap-2">
          {NAVIGATION.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "rounded-full px-3 py-2 text-sm font-medium transition hover:bg-zinc-900/60",
                  isActive
                    ? "text-white"
                    : "text-zinc-400 hover:text-zinc-100"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-5 w-5" />
                  {label}
                </span>
              </Link>
            );
          })}
          <IconButton subtle aria-label="Notifications">
            <Heart className="h-5 w-5" />
          </IconButton>
          {user && (
            <Link href={`/profile/${user.username}`}>
              <Avatar
                src={user.avatarUrl}
                alt={user.name}
                size={34}
                showRing={false}
                className="border border-white/10"
              />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

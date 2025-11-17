'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  Compass,
  Heart,
  Home,
  MessageCircle,
  SquarePlus,
} from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/context/AuthContext";

const MOBILE_NAV = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/explore", icon: Compass, label: "Explore" },
  { href: "/create", icon: SquarePlus, label: "Create" },
  { href: "/messages", icon: MessageCircle, label: "Messages" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-zinc-800 bg-zinc-950/90 px-4 backdrop-blur md:hidden">
      {MOBILE_NAV.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex h-10 w-10 items-center justify-center rounded-full transition",
              isActive ? "text-white" : "text-zinc-400 hover:text-zinc-100"
            )}
            aria-label={label}
          >
            <Icon className="h-5 w-5" />
          </Link>
        );
      })}
      <button
        className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-400 transition hover:text-zinc-100"
        aria-label="Notifications"
      >
        <Heart className="h-5 w-5" />
      </button>
      {user && (
        <Link
          href={`/profile/${user.username}`}
          className={clsx(
            "flex h-10 w-10 items-center justify-center rounded-full",
            pathname.startsWith("/profile")
              ? "ring-2 ring-sky-500/70"
              : "ring-0"
          )}
        >
          <Avatar src={user.avatarUrl} alt={user.name} size={34} />
        </Link>
      )}
    </nav>
  );
}

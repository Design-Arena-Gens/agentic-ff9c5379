'use client';

import Image from "next/image";
import { clsx } from "clsx";

type AvatarProps = {
  src: string;
  alt: string;
  size?: number;
  className?: string;
  showRing?: boolean;
  isLive?: boolean;
};

const FALLBACK =
  "https://avatar.vercel.sh/anonymous.svg?size=160&background=111827&color=ede9fe";

export function Avatar({
  src,
  alt,
  size = 40,
  className,
  showRing,
  isLive,
}: AvatarProps) {
  const dimension = typeof size === "number" ? `${size}px` : size;

  const ringClass = showRing
    ? isLive
      ? "ring-2 ring-offset-2 ring-red-500/70 ring-offset-zinc-950"
      : "ring-2 ring-offset-2 ring-sky-500/40 ring-offset-zinc-950"
    : "";

  return (
    <div
      className={clsx(
        "relative shrink-0 overflow-hidden rounded-full bg-zinc-800 text-xs text-white ring-inset",
        ringClass,
        className
      )}
      style={{ width: dimension, height: dimension }}
    >
      <Image
        src={src || FALLBACK}
        alt={alt}
        fill
        sizes="80px"
        className="object-cover"
      />
    </div>
  );
}

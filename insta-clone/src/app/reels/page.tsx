'use client';

import Image from "next/image";

import { useFeed } from "@/context/FeedContext";
import { formatRelativeTime } from "@/lib/format";

export default function ReelsPage() {
  const { data } = useFeed();
  const reels = data.posts.slice(0, 6);

  return (
    <div className="flex w-full flex-col gap-6">
      <header>
        <h1 className="text-xl font-semibold text-white">Reels Showcase</h1>
        <p className="text-sm text-zinc-500">
          Vertical highlights curated from the community. Tap a tile to open the full experience.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reels.map((reel) => (
          <article
            key={reel.id}
            className="relative aspect-[9/16] overflow-hidden rounded-3xl border border-white/5 bg-zinc-900/40"
          >
            <Image
              src={reel.media[0]}
              alt={reel.caption}
              fill
              sizes="(max-width: 768px) 50vw, 360px"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-black/70 via-black/0 to-transparent p-4 text-sm">
              <span className="font-semibold text-white line-clamp-2">
                {reel.caption}
              </span>
              <span className="text-xs text-zinc-300">
                {formatRelativeTime(reel.createdAt)}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

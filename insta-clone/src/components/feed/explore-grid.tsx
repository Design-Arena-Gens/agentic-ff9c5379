'use client';

import Image from "next/image";
import Link from "next/link";
import { clsx } from "clsx";
import { Heart, MessageCircle } from "lucide-react";

import { useFeed } from "@/context/FeedContext";

export function ExploreGrid() {
  const { data } = useFeed();

  return (
    <div className="columns-1 space-y-4 sm:columns-2 lg:columns-3">
      {data.posts.map((post, index) => {
        const author = data.users.find((candidate) => candidate.id === post.authorId);
        if (!author) return null;
        const sizeClass = clsx(
          "relative mb-4 block overflow-hidden rounded-3xl border border-white/5 bg-zinc-900/40",
          index % 5 === 0 ? "aspect-[4/5]" : "aspect-square"
        );
        return (
          <Link key={post.id} href={`/profile/${author.username}`} className={sizeClass}>
            <Image
              src={post.media[0]}
              alt={post.caption}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover transition duration-500 hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition hover:bg-black/40 hover:opacity-100">
              <div className="flex items-center gap-6 text-sm font-semibold text-white">
                <span className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  {post.likedBy.length}
                </span>
                <span className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  {post.comments.length}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

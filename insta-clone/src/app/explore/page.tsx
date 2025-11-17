'use client';

import { ExploreGrid } from "@/components/feed/explore-grid";
import { useFeed } from "@/context/FeedContext";

export default function ExplorePage() {
  const { data } = useFeed();
  const trendingTags = Array.from(
    new Set(data.posts.flatMap((post) => post.tags ?? []))
  ).slice(0, 6);

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="rounded-3xl border border-white/5 bg-zinc-900/40 px-6 py-5">
        <h1 className="text-base font-semibold text-zinc-100">Discover</h1>
        {trendingTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {trendingTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sky-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </section>
      <ExploreGrid />
    </div>
  );
}

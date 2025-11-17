'use client';

import { Fragment } from "react";

import { StoryCarousel } from "@/components/feed/story-carousel";
import { PostCard } from "@/components/feed/post-card";
import { SuggestionPanel } from "@/components/feed/suggestion-panel";
import { useFeed } from "@/context/FeedContext";

export default function HomePage() {
  const { data } = useFeed();

  return (
    <div className="flex w-full flex-col gap-6 md:flex-row">
      <section className="flex w-full flex-1 flex-col gap-6 md:max-w-2xl">
        <StoryCarousel />
        <div className="flex flex-col gap-6">
          {data.posts.map((post) => (
            <Fragment key={post.id}>
              <PostCard post={post} />
            </Fragment>
          ))}
        </div>
      </section>
      <SuggestionPanel />
    </div>
  );
}

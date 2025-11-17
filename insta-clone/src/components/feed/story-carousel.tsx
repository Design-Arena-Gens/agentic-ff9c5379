'use client';

import { Plus } from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";
import { formatRelativeTime } from "@/lib/format";

export function StoryCarousel() {
  const { data, markStoryViewed } = useFeed();
  const { user } = useAuth();

  const storiesWithUser = data.stories
    .map((story) => {
      const author = data.users.find((candidate) => candidate.id === story.userId);
      if (!author) return null;
      return { story, author };
    })
    .filter(Boolean) as {
    story: (typeof data.stories)[number];
    author: (typeof data.users)[number];
  }[];

  return (
    <div className="no-scrollbar flex gap-4 overflow-x-auto pb-3">
      {user && (
        <button className="flex w-20 shrink-0 flex-col items-center gap-2 text-sm">
          <span className="relative">
            <Avatar
              src={user.avatarUrl}
              alt={user.name}
              size={64}
              showRing={false}
              className="border border-white/10"
            />
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg shadow-sky-500/30">
              <Plus className="h-4 w-4" strokeWidth={3} />
            </span>
          </span>
          <span className="text-xs text-zinc-400">Your story</span>
        </button>
      )}
      {storiesWithUser.map(({ story, author }) => {
        const viewed = user ? story.viewers.includes(user.id) : false;
        return (
          <button
            key={story.id}
            onClick={() => {
              if (user) {
                markStoryViewed(story.id, user.id);
              }
            }}
            className="flex w-20 shrink-0 flex-col items-center gap-2 text-sm transition hover:scale-[1.02]"
          >
            <Avatar
              src={author.avatarUrl}
              alt={author.name}
              size={64}
              showRing
              isLive={Boolean(story.isLive)}
              className={viewed ? "opacity-60" : ""}
            />
            <span className="truncate text-xs text-zinc-200">
              {author.username}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-zinc-500">
              {formatRelativeTime(story.postedAt)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

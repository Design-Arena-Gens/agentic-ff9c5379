'use client';

import Link from "next/link";

import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";
import { formatCompactNumber } from "@/lib/format";

export function SuggestionPanel() {
  const { data, updateUser } = useFeed();
  const { user, logout } = useAuth();

  if (!user) return null;

  const suggestions = data.users
    .filter((candidate) => candidate.id !== user.id)
    .slice(0, 5);

  return (
    <aside className="hidden w-80 shrink-0 flex-col gap-6 md:flex">
      <div className="flex items-center justify-between rounded-3xl border border-white/5 bg-zinc-900/50 px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar src={user.avatarUrl} alt={user.name} size={54} />
          <div className="flex flex-col">
            <span className="font-semibold text-zinc-100">{user.username}</span>
            <span className="text-sm text-zinc-500">{user.name}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-sm font-semibold text-sky-400 transition hover:text-sky-300"
        >
          Switch
        </button>
      </div>

      <div className="rounded-3xl border border-white/5 bg-zinc-900/50 px-5 py-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-100">
            Suggested for you
          </h2>
          <Link href="/explore" className="text-xs font-medium text-zinc-400">
            See all
          </Link>
        </div>
        <ul className="mt-4 space-y-4">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={suggestion.avatarUrl} alt={suggestion.name} size={44} />
                <div className="flex flex-col">
                  <Link
                    href={`/profile/${suggestion.username}`}
                    className="font-semibold text-zinc-100"
                  >
                    {suggestion.username}
                  </Link>
                  <span className="text-xs text-zinc-500">
                    {formatCompactNumber(suggestion.stats.followers)} followers
                  </span>
                </div>
              </div>
              <button
                className="text-sm font-semibold text-sky-400 transition hover:text-sky-300"
                onClick={() =>
                  updateUser(suggestion.id, {
                    stats: {
                      ...suggestion.stats,
                      followers: suggestion.stats.followers + 1,
                    },
                  })
                }
              >
                Follow
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

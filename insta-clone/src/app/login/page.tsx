'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera } from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";

export default function LoginPage() {
  const router = useRouter();
  const { registerUser, loginById, loginByUsername } = useAuth();
  const { data } = useFeed();
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 py-12 text-white">
      <div className="w-full max-w-3xl rounded-3xl border border-white/5 bg-zinc-900/70 shadow-2xl shadow-black/40 md:grid md:grid-cols-[1.2fr_1fr]">
        <section className="flex flex-col gap-6 border-b border-white/5 px-8 py-10 md:border-b-0 md:border-r">
          <div>
            <div className="flex items-center gap-3 text-2xl font-semibold">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white">
                <Camera className="h-5 w-5" />
              </span>
              Instaverse
            </div>
            <p className="mt-3 text-sm text-zinc-400">
              Continue as one of our creators or craft a new profile to share your world.
            </p>
          </div>
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              Featured Creators
            </h2>
            <ul className="space-y-3">
              {data.users.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => {
                      loginById(user.id);
                      router.push("/");
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-left transition hover:border-sky-500/40 hover:bg-sky-500/10"
                  >
                    <span className="flex items-center gap-3">
                      <Avatar src={user.avatarUrl} alt={user.name} size={48} />
                      <span>
                        <p className="font-semibold text-zinc-100">{user.username}</p>
                        <p className="text-xs text-zinc-400">{user.name}</p>
                      </span>
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                      Enter
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="flex flex-col gap-6 px-8 py-10">
          <h2 className="text-lg font-semibold text-zinc-100">
            Create a new profile
          </h2>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              setError(null);
              if (!username.trim()) {
                setError("Choose a username to continue.");
                return;
              }
              const existing = loginByUsername(username.trim());
              if (existing) {
                router.push("/");
                return;
              }
              const user = registerUser({
                username,
                name: name || username,
                avatarUrl,
              });
              if (!user) {
                setError("That username is already taken. Try something else.");
                return;
              }
              router.push("/");
            }}
          >
            <label className="block space-y-2 text-sm">
              <span className="text-xs uppercase tracking-widest text-zinc-500">
                Username
              </span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="creative.studio"
                className="w-full rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-sky-500/40 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span className="text-xs uppercase tracking-widest text-zinc-500">
                Display name
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Creative Studio"
                className="w-full rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-sky-500/40 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span className="text-xs uppercase tracking-widest text-zinc-500">
                Avatar URL
              </span>
              <input
                value={avatarUrl}
                onChange={(event) => setAvatarUrl(event.target.value)}
                placeholder="https://"
                className="w-full rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-sky-500/40 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </label>
            {error && <p className="text-sm text-rose-400">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-sky-500 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
            >
              Continue
            </button>
          </form>
          <p className="text-xs text-zinc-500">
            Already have a profile? Enter the username in the field above to sign in.
          </p>
        </section>
      </div>
    </div>
  );
}

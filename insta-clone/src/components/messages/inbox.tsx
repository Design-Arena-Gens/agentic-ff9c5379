'use client';

import { FormEvent, useMemo, useState } from "react";
import { Paperclip, Send } from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";
import { formatRelativeTime } from "@/lib/format";

type ThreadPreview = {
  id: string;
  participants: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string;
  }[];
  lastMessage: {
    content: string;
    createdAt: string;
    senderName: string;
  } | null;
};

export function Inbox() {
  const { user } = useAuth();
  const { data, createThreadMessage } = useFeed();
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messageDraft, setMessageDraft] = useState("");

  const threads = useMemo<ThreadPreview[]>(() => {
    if (!user) return [];
    return data.threads
      .filter((thread) => thread.participantIds.includes(user.id))
      .map((thread) => {
        const participants = thread.participantIds
          .filter((id) => id !== user.id)
          .map((id) => data.users.find((candidate) => candidate.id === id))
          .filter(Boolean)
          .map((participant) => ({
            id: participant!.id,
            name: participant!.name,
            username: participant!.username,
            avatarUrl: participant!.avatarUrl,
          }));

        const lastMessage = thread.messages[thread.messages.length - 1];
        const sender = lastMessage
          ? data.users.find((candidate) => candidate.id === lastMessage.senderId)
          : null;

        return {
          id: thread.id,
          participants,
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                senderName: sender?.username ?? "Unknown",
              }
            : null,
        };
      });
  }, [data.threads, data.users, user]);

  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ?? threads[0] ?? null;

  const activeThreadMessages = useMemo(() => {
    if (!activeThread) return [];
    const origin = data.threads.find((thread) => thread.id === activeThread.id);
    if (!origin) return [];
    return origin.messages.map((message) => ({
      ...message,
      author: data.users.find((candidate) => candidate.id === message.senderId) ?? null,
    }));
  }, [activeThread, data.threads, data.users]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!user || !activeThread || !messageDraft.trim()) return;
    createThreadMessage(activeThread.id, { senderId: user.id, content: messageDraft });
    setMessageDraft("");
  };

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/5 bg-zinc-900/40 p-12 text-center text-zinc-400">
        Sign in to read your inbox.
      </div>
    );
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-white/5 bg-zinc-900/60 p-6 shadow-2xl shadow-black/40 md:grid-cols-[260px_1fr]">
      <aside className="space-y-4">
        <h2 className="px-2 text-sm font-semibold uppercase tracking-widest text-zinc-500">
          Messages
        </h2>
        <ul className="space-y-2">
          {threads.map((thread) => {
            const isActive = activeThread?.id === thread.id;
            const label = thread.participants.map((p) => p.username).join(", ");
            return (
              <li key={thread.id}>
                <button
                  onClick={() => setActiveThreadId(thread.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                    isActive ? "bg-sky-500/10 text-white" : "hover:bg-white/5"
                  }`}
                >
                  <Avatar
                    src={thread.participants[0]?.avatarUrl ?? ""}
                    alt={label}
                    size={40}
                  />
                  <div className="flex flex-1 flex-col">
                    <span className="font-semibold text-zinc-100">{label}</span>
                    {thread.lastMessage && (
                      <span className="text-xs text-zinc-500 line-clamp-1">
                        {thread.lastMessage.senderName}: {thread.lastMessage.content}
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {activeThread ? (
        <section className="flex min-h-[420px] flex-col rounded-3xl border border-white/5 bg-zinc-950/40">
          <header className="flex items-center gap-3 border-b border-white/5 px-6 py-4">
            {activeThread.participants.slice(0, 2).map((participant) => (
              <Avatar
                key={participant.id}
                src={participant.avatarUrl}
                alt={participant.name}
                size={44}
              />
            ))}
            <div className="flex flex-col">
              <span className="font-semibold text-zinc-100">
                {activeThread.participants.map((p) => p.username).join(", ")}
              </span>
              {activeThread.lastMessage && (
                <span className="text-xs text-zinc-500">
                  Active {formatRelativeTime(activeThread.lastMessage.createdAt)}
                </span>
              )}
            </div>
          </header>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-6">
            {activeThreadMessages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                Start the conversation ✨
              </div>
            ) : (
              activeThreadMessages.map((message) => {
                const isOwn = message.senderId === user.id;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[60%] rounded-2xl px-4 py-3 text-sm ${
                        isOwn
                          ? "bg-sky-500 text-white"
                          : "bg-white/5 text-zinc-100"
                      }`}
                    >
                      <p>{message.content}</p>
                      <span className="mt-2 block text-[10px] uppercase tracking-widest text-white/60">
                        {formatRelativeTime(message.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-t border-white/5 px-6 py-4"
          >
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-zinc-400 transition hover:text-white"
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <input
              value={messageDraft}
              onChange={(event) => setMessageDraft(event.target.value)}
              placeholder="Message..."
              className="flex-1 rounded-full bg-white/5 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
            <button
              type="submit"
              disabled={!messageDraft.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-zinc-700"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      ) : (
        <section className="flex min-h-[420px] items-center justify-center rounded-3xl border border-dashed border-white/10 text-sm text-zinc-500">
          Select a conversation to get started.
        </section>
      )}
    </div>
  );
}

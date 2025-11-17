'use client';

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  Bookmark,
  Dot,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
} from "lucide-react";

import { Avatar } from "@/components/shared/avatar";
import { IconButton } from "@/components/shared/icon-button";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";
import { formatCaption, formatCompactNumber, formatRelativeTime } from "@/lib/format";
import type { Post } from "@/types";

type PostCardProps = {
  post: Post;
};

export function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const { data, toggleLike, toggleBookmark, addComment } = useFeed();
  const author = data.users.find((candidate) => candidate.id === post.authorId);
  const [activeMedia, setActiveMedia] = useState(0);
  const [commentDraft, setCommentDraft] = useState("");
  const isLiked = user ? post.likedBy.includes(user.id) : false;
  const isSaved = user ? post.bookmarks.includes(user.id) : false;

  const renderedCaption = useMemo(() => formatCaption(post.caption), [post.caption]);

  if (!author) return null;

  const totalLikes = post.likedBy.length;
  const totalComments = post.comments.length;

  return (
    <article className="overflow-hidden rounded-3xl border border-white/5 bg-zinc-900/50 shadow-2xl shadow-black/30 backdrop-blur">
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <Avatar src={author.avatarUrl} alt={author.name} size={42} showRing={false} />
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <span>{author.username}</span>
              <Dot className="h-4 w-4 text-zinc-500" />
              <span className="text-xs uppercase tracking-wider text-zinc-500">
                {formatRelativeTime(post.createdAt)}
              </span>
            </div>
            {post.location && (
              <span className="text-xs text-zinc-500">{post.location}</span>
            )}
          </div>
        </div>
        <IconButton subtle aria-label="More">
          <MoreHorizontal className="h-5 w-5" />
        </IconButton>
      </header>

      <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-800">
        <Image
          key={post.media[activeMedia]}
          src={post.media[activeMedia]}
          alt={post.caption}
          fill
          sizes="(max-width: 768px) 100vw, 720px"
          className="object-cover"
          priority={false}
        />
        {post.media.length > 1 && (
          <>
            <button
              onClick={() =>
                setActiveMedia((index) =>
                  index === 0 ? post.media.length - 1 : index - 1
                )
              }
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
              aria-label="Previous media"
            >
              {"<"}
            </button>
            <button
              onClick={() =>
                setActiveMedia((index) =>
                  index === post.media.length - 1 ? 0 : index + 1
                )
              }
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
              aria-label="Next media"
            >
              {">"}
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
              {post.media.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-7 rounded-full transition ${
                    idx === activeMedia ? "bg-white" : "bg-white/30"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <footer className="flex flex-col gap-3 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <IconButton
              aria-label={isLiked ? "Unlike" : "Like"}
              active={isLiked}
              onClick={() => user && toggleLike(post.id, user.id)}
            >
              <Heart className="h-6 w-6" fill={isLiked ? "currentColor" : "none"} />
            </IconButton>
            <IconButton aria-label="Comment">
              <MessageCircle className="h-6 w-6" />
            </IconButton>
            <IconButton aria-label="Share">
              <Send className="h-6 w-6" />
            </IconButton>
          </div>
          <IconButton
            aria-label={isSaved ? "Remove from saved" : "Save"}
            onClick={() => user && toggleBookmark(post.id, user.id)}
          >
            <Bookmark
              className="h-6 w-6"
              fill={isSaved ? "currentColor" : "none"}
            />
          </IconButton>
        </div>

        <div className="space-y-2 text-sm text-zinc-200">
          <p className="font-semibold">
            {formatCompactNumber(totalLikes)} {totalLikes === 1 ? "like" : "likes"}
          </p>
          <p
            className="text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderedCaption }}
          />
          {post.tags && post.tags.length > 0 && (
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              {post.tags.join(" ")}
            </p>
          )}
          {totalComments > 0 && (
            <button className="text-xs font-medium text-zinc-400 transition hover:text-zinc-100">
              View all {totalComments} comments
            </button>
          )}
          <ul className="space-y-2">
            {post.comments.slice(-2).map((comment) => {
              const commentAuthor = data.users.find(
                (candidate) => candidate.id === comment.userId
              );
              if (!commentAuthor) return null;
              return (
                <li key={comment.id} className="leading-snug">
                  <span className="mr-2 font-semibold text-zinc-100">
                    {commentAuthor.username}
                  </span>
                  <span className="text-zinc-300">{comment.message}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {user && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!commentDraft.trim()) return;
              addComment(post.id, { userId: user.id, message: commentDraft });
              setCommentDraft("");
            }}
            className="flex items-center gap-3 border-t border-white/5 pt-3 text-sm"
          >
            <input
              value={commentDraft}
              onChange={(event) => setCommentDraft(event.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentDraft.trim()}
              className="font-semibold text-sky-400 disabled:opacity-40"
            >
              Post
            </button>
          </form>
        )}
      </footer>
    </article>
  );
}

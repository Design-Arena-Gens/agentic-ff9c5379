'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Comment,
  FeedState,
  Message,
  MessageThread,
  Post,
  User,
} from "@/types";
import { seedData } from "@/data/seed";
import { readStorage, writeStorage } from "@/lib/storage";

const STORAGE_KEY = "insta-clone-feed-state-v1";

type CreatePostPayload = {
  authorId: string;
  media: string[];
  caption: string;
  location?: string;
  tags?: string[];
};

type UpdateUserPayload = Partial<Omit<User, "id" | "username">> & {
  username?: string;
};

type FeedContextValue = {
  data: FeedState;
  isReady: boolean;
  addOrUpdateUser: (user: User) => void;
  updateUser: (userId: string, payload: UpdateUserPayload) => void;
  addPost: (payload: CreatePostPayload) => Post | null;
  toggleLike: (postId: string, userId: string) => void;
  toggleBookmark: (postId: string, userId: string) => void;
  addComment: (
    postId: string,
    payload: { userId: string; message: string }
  ) => Comment | null;
  markStoryViewed: (storyId: string, userId: string) => void;
  createThreadMessage: (
    threadId: string,
    payload: { senderId: string; content: string }
  ) => Message | null;
  createDirectThread: (userIds: string[]) => MessageThread;
};

const FeedContext = createContext<FeedContextValue | undefined>(undefined);

function ensureArray<T>(value: T[] | undefined, fallback: T[] = []) {
  return Array.isArray(value) ? value : fallback;
}

export function FeedProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FeedState>(seedData);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stored = readStorage<FeedState | null>(STORAGE_KEY, null);
    if (stored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- safe hydration after reading localStorage
      setState({
        users: ensureArray(stored.users, seedData.users),
        stories: ensureArray(stored.stories, seedData.stories),
        posts: ensureArray(stored.posts, seedData.posts),
        threads: ensureArray(stored.threads, seedData.threads),
      });
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    writeStorage(STORAGE_KEY, state);
  }, [state, isReady]);

  const addOrUpdateUser = useCallback((user: User) => {
    setState((prev) => {
      const existingIndex = prev.users.findIndex((u) => u.id === user.id);
      if (existingIndex === -1) {
        return {
          ...prev,
          users: [user, ...prev.users],
        };
      }

      const nextUsers = [...prev.users];
      nextUsers[existingIndex] = { ...nextUsers[existingIndex], ...user };
      return { ...prev, users: nextUsers };
    });
  }, []);

  const updateUser = useCallback(
    (userId: string, payload: UpdateUserPayload) => {
      setState((prev) => {
        const target = prev.users.find((user) => user.id === userId);
        if (!target) {
          return prev;
        }

        const next: User = {
          ...target,
          ...payload,
          stats: payload.stats ? { ...target.stats, ...payload.stats } : target.stats,
          highlights: payload.highlights ?? target.highlights,
        };

        return {
          ...prev,
          users: prev.users.map((user) =>
            user.id === userId ? next : user
          ),
        };
      });
    },
    []
  );

  const addPost = useCallback(
    (payload: CreatePostPayload): Post | null => {
      if (!payload.media.length) return null;

      const newPost: Post = {
        id: crypto.randomUUID(),
        authorId: payload.authorId,
        media: payload.media,
        caption: payload.caption,
        location: payload.location,
        createdAt: new Date().toISOString(),
        likedBy: [],
        bookmarks: [],
        comments: [],
        tags: payload.tags ?? [],
      };

      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
      }));

      return newPost;
    },
    []
  );

  const toggleLike = useCallback((postId: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const hasLiked = post.likedBy.includes(userId);
        return {
          ...post,
          likedBy: hasLiked
            ? post.likedBy.filter((id) => id !== userId)
            : [...post.likedBy, userId],
        };
      }),
    }));
  }, []);

  const toggleBookmark = useCallback((postId: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const hasBookmark = post.bookmarks.includes(userId);
        return {
          ...post,
          bookmarks: hasBookmark
            ? post.bookmarks.filter((id) => id !== userId)
            : [...post.bookmarks, userId],
        };
      }),
    }));
  }, []);

  const addComment = useCallback(
    (
      postId: string,
      payload: { userId: string; message: string }
    ): Comment | null => {
      if (!payload.message.trim()) return null;

      const comment: Comment = {
        id: crypto.randomUUID(),
        userId: payload.userId,
        message: payload.message.trim(),
        createdAt: new Date().toISOString(),
        likes: 0,
      };

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) =>
          post.id === postId
            ? { ...post, comments: [...post.comments, comment] }
            : post
        ),
      }));

      return comment;
    },
    []
  );

  const markStoryViewed = useCallback((storyId: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((story) =>
        story.id === storyId && !story.viewers.includes(userId)
          ? { ...story, viewers: [...story.viewers, userId] }
          : story
      ),
    }));
  }, []);

  const createThreadMessage = useCallback(
    (
      threadId: string,
      payload: { senderId: string; content: string }
    ): Message | null => {
      if (!payload.content.trim()) return null;
      const message: Message = {
        id: crypto.randomUUID(),
        senderId: payload.senderId,
        content: payload.content.trim(),
        createdAt: new Date().toISOString(),
        seenBy: [payload.senderId],
      };

      setState((prev) => ({
        ...prev,
        threads: prev.threads.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [...thread.messages, message],
                updatedAt: message.createdAt,
              }
            : thread
        ),
      }));

      return message;
    },
    []
  );

  const createDirectThread = useCallback((userIds: string[]): MessageThread => {
    const thread: MessageThread = {
      id: crypto.randomUUID(),
      participantIds: userIds,
      messages: [],
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      threads: [thread, ...prev.threads],
    }));

    return thread;
  }, []);

  const value = useMemo<FeedContextValue>(
    () => ({
      data: state,
      isReady,
      addOrUpdateUser,
      updateUser,
      addPost,
      toggleLike,
      toggleBookmark,
      addComment,
      markStoryViewed,
      createThreadMessage,
      createDirectThread,
    }),
    [
      state,
      isReady,
      addOrUpdateUser,
      updateUser,
      addPost,
      toggleLike,
      toggleBookmark,
      addComment,
      markStoryViewed,
      createThreadMessage,
      createDirectThread,
    ]
  );

  return (
    <FeedContext.Provider value={value}>{children}</FeedContext.Provider>
  );
}

export function useFeed() {
  const context = useContext(FeedContext);
  if (!context) {
    throw new Error("useFeed must be used within FeedProvider");
  }

  return context;
}

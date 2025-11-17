export type User = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string;
  bio: string;
  website?: string;
  isVerified?: boolean;
  highlights?: Highlight[];
  stats: {
    posts: number;
    followers: number;
    following: number;
  };
};

export type Highlight = {
  id: string;
  label: string;
  coverUrl: string;
};

export type Story = {
  id: string;
  userId: string;
  imageUrl: string;
  postedAt: string;
  isLive?: boolean;
  viewers: string[];
};

export type Comment = {
  id: string;
  userId: string;
  message: string;
  createdAt: string;
  likes: number;
};

export type Post = {
  id: string;
  authorId: string;
  media: string[];
  caption: string;
  location?: string;
  createdAt: string;
  likedBy: string[];
  bookmarks: string[];
  comments: Comment[];
  tags?: string[];
};

export type Message = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  seenBy: string[];
};

export type MessageThread = {
  id: string;
  participantIds: string[];
  messages: Message[];
  updatedAt: string;
};

export type FeedState = {
  users: User[];
  stories: Story[];
  posts: Post[];
  threads: MessageThread[];
};

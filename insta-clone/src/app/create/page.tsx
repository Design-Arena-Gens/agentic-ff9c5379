'use client';

import { CreatePostForm } from "@/components/forms/create-post-form";

export default function CreatePage() {
  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white">Share a new post</h1>
        <p className="text-sm text-zinc-500">
          Upload photos or videos, add a caption, and bring your community into the moment.
        </p>
      </div>
      <CreatePostForm />
    </div>
  );
}

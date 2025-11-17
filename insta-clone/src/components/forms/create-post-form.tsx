'use client';

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Hash, MapPin, UploadCloud } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/context/FeedContext";

type UploadPreview = {
  url: string;
  file: File;
};

export function CreatePostForm() {
  const { user } = useAuth();
  const { addPost } = useFeed();
  const router = useRouter();
  const [preview, setPreview] = useState<UploadPreview[]>([]);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [tags, setTags] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/5 bg-zinc-900/40 p-12 text-center text-zinc-400">
        Sign in to share your moments.
      </div>
    );
  }

  const handleFileChange = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setError(null);
    const accepted = Array.from(files).slice(0, 6);

    const readers = await Promise.all(
      accepted.map(
        (file) =>
          new Promise<UploadPreview>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({ url: reader.result as string, file });
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
          })
      )
    );

    setPreview(readers);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!preview.length) {
      setError("Please select at least one image.");
      return;
    }

    setIsUploading(true);
    try {
      const media = preview.map((item) => item.url);
      addPost({
        authorId: user.id,
        media,
        caption,
        location,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
          .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`)),
      });
      router.push("/");
      router.refresh();
    } catch (uploadError) {
      console.error(uploadError);
      setError("Something went wrong while creating the post.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 rounded-3xl border border-white/5 bg-zinc-900/50 p-6 shadow-xl shadow-black/30 md:grid-cols-2 md:p-10"
    >
      <div className="space-y-4">
        <label
          htmlFor="media-upload"
          className="flex h-72 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-zinc-700 bg-zinc-950/60 text-center text-zinc-400 transition hover:border-sky-500/60 hover:text-sky-400"
        >
          <UploadCloud className="h-10 w-10" />
          <p className="text-sm font-medium">
            Drag and drop photos or videos
          </p>
          <p className="text-xs text-zinc-500">Up to 6 files</p>
          <input
            id="media-upload"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => handleFileChange(event.target.files)}
          />
        </label>
        {error && <p className="text-sm text-rose-400">{error}</p>}
      </div>

      <div className="flex flex-col gap-6">
        <div className="grid gap-4">
          <textarea
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write a caption..."
            className="min-h-[160px] rounded-2xl border border-white/5 bg-zinc-950/60 p-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500/40 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
          <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-zinc-950/50 px-4 py-3 text-sm text-zinc-200 focus-within:border-sky-500/40 focus-within:ring-2 focus-within:ring-sky-500/30">
            <MapPin className="h-4 w-4 text-zinc-500" />
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Add location"
              className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-zinc-950/50 px-4 py-3 text-sm text-zinc-200 focus-within:border-sky-500/40 focus-within:ring-2 focus-within:ring-sky-500/30">
            <Hash className="h-4 w-4 text-zinc-500" />
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="Add tags separated by commas"
              className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
          </label>
        </div>

        {preview.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              Preview
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {preview.map((item) => (
                <div
                  key={item.url}
                  className="relative aspect-square overflow-hidden rounded-2xl border border-white/5"
                >
                  <Image
                    src={item.url}
                    alt="Preview"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            className="rounded-full px-4 py-2 text-sm font-semibold text-zinc-400 hover:text-zinc-100"
            onClick={() => {
              setPreview([]);
              setCaption("");
              setLocation("");
              setTags("");
            }}
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={isUploading || !preview.length}
            className="rounded-full bg-sky-500 px-6 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-zinc-700"
          >
            {isUploading ? "Publishing..." : "Share"}
          </button>
        </div>
      </div>
    </form>
  );
}

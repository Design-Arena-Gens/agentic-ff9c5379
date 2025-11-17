'use client';

import { Inbox } from "@/components/messages/inbox";

export default function MessagesPage() {
  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white">Direct Messages</h1>
        <p className="text-sm text-zinc-500">
          Continue the conversations that keep your collaborations moving.
        </p>
      </div>
      <Inbox />
    </div>
  );
}

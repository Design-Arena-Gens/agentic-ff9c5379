'use client';

import { Check } from "lucide-react";

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center justify-center rounded-full bg-sky-500 text-white">
      <Check className="h-3.5 w-3.5" strokeWidth={3} />
    </span>
  );
}

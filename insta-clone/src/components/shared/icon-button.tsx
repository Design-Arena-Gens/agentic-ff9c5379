'use client';

import { clsx } from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  subtle?: boolean;
  children: ReactNode;
};

export function IconButton({
  active,
  subtle,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center rounded-full p-2 transition",
        subtle ? "text-zinc-400 hover:text-zinc-100" : "hover:bg-zinc-800/70",
        active && "text-rose-500 hover:text-rose-400",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import type { ImageProps } from "next/image";

type Props = Omit<ImageProps, "onError"> & {
  fallbackClassName?: string;
};

export default function ImageWithFallback({ fallbackClassName, ...props }: Props) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        className={
          fallbackClassName ??
          "w-full h-full flex flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400"
        }
      >
        <svg className="w-8 h-8 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5M4.5 3h15A1.5 1.5 0 0121 4.5v15a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 19.5v-15A1.5 1.5 0 014.5 3z" />
        </svg>
        <span className="text-[10px] opacity-50">Sem foto</span>
      </div>
    );
  }

  return <Image {...props} onError={() => setError(true)} />;
}

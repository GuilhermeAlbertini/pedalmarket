"use client";

import { useState, useRef, useEffect } from "react";
import ImageWithFallback from "@/components/ImageWithFallback";

type Props = { photos: string[]; title: string };

export default function PhotoGallery({ photos, title }: Props) {
  const [active, setActive] = useState(0);
  const [showHint, setShowHint] = useState(photos.length > 1);
  const touchStartX = useRef<number>(0);

  useEffect(() => {
    if (!showHint) return;
    const timer = setTimeout(() => setShowHint(false), 3000);
    return () => clearTimeout(timer);
  }, [showHint]);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100"
        onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - touchStartX.current;
          if (delta > 50) setActive((i) => Math.max(0, i - 1));
          else if (delta < -50) setActive((i) => Math.min(photos.length - 1, i + 1));
        }}
      >
        <ImageWithFallback
          src={photos[active]}
          alt={title}
          fill
          className="object-cover"
          unoptimized
          priority
        />
      </div>

      {photos.length > 1 && showHint && (
        <p className="md:hidden text-center text-[10px] text-slate-400 -mt-1">
          ← Deslize →
        </p>
      )}

      {photos.length > 1 && (
        <div className="flex gap-2">
          {photos.map((photo, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={`relative h-20 w-20 rounded-lg overflow-hidden border-2 transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                i === active
                  ? "border-[#F97316]"
                  : "border-transparent opacity-50 hover:opacity-80"
              }`}
            >
              <ImageWithFallback
                src={photo}
                alt={`${title} — foto ${i + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { GalleryImage } from "@/types/database";
import { getStoragePublicUrl } from "@/lib/supabase/config";
import { cn } from "@/lib/utils/cn";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems = images.filter((img) =>
    Boolean(getStoragePublicUrl(img.storage_path))
  );

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || visibleItems.length === 0) return null;
      return (prev - 1 + visibleItems.length) % visibleItems.length;
    });
  }, [visibleItems.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || visibleItems.length === 0) return null;
      return (prev + 1) % visibleItems.length;
    });
  }, [visibleItems.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, handlePrev, handleNext]);

  if (visibleItems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-14 text-center">
        <p className="text-sm text-ink-secondary">
          Galeri fotoğrafları yakında burada sergilenecektir.
        </p>
      </div>
    );
  }

  const activeImage =
    activeIndex !== null ? visibleItems[activeIndex] ?? null : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {visibleItems.map((img, index) => {
          const url = getStoragePublicUrl(img.storage_path)!;
          const isFeatured = index === 0 || index === 3;

          return (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "group relative overflow-hidden rounded-2xl bg-muted text-left shadow-xs transition-all duration-300 hover:shadow-md cursor-pointer focus-visible:ring-2 focus-visible:ring-accent",
                isFeatured
                  ? "aspect-[4/5] md:row-span-1"
                  : "aspect-[4/5]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={img.alt_text}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
              {img.caption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="text-xs font-medium text-white line-clamp-2">
                    {img.caption}
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {activeImage && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt_text}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Görseli kapat"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {visibleItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Önceki fotoğraf"
                className="absolute left-3 sm:left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Sonraki fotoğraf"
                className="absolute right-3 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative flex max-h-[85vh] max-w-4xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getStoragePublicUrl(activeImage.storage_path) ?? ""}
              alt={activeImage.alt_text}
              className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
            <div className="flex items-center gap-3 text-xs text-white/80">
              <span>
                {activeIndex + 1} / {visibleItems.length}
              </span>
              {activeImage.caption && (
                <span>• {activeImage.caption}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

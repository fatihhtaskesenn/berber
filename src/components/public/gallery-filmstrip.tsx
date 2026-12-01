"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { GalleryImage } from "@/types/database";
import { getStoragePublicUrl } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

export function GalleryFilmstrip({ images }: { images: GalleryImage[] }) {
  const validImages = images.filter((img) =>
    Boolean(getStoragePublicUrl(img.storage_path))
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (validImages.length === 0) return;
    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 55;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const track = trackRef.current;
      if (track && !paused) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current += speedPxPerSec * dt;
          if (offsetRef.current >= halfWidth) {
            offsetRef.current -= halfWidth;
          }
          track.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, validImages.length]);

  if (validImages.length === 0) return null;

  const trackItems = [...validImages, ...validImages];

  return (
    <section className="border-b border-border-subtle bg-surface py-14 sm:py-16 overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Galeri
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            Atölyemizden Kareler
          </h2>
        </div>
        <Link href="/galeri">
          <Button variant="outline" size="sm">
            Tüm Galeriyi Gör
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-24 bg-gradient-to-r from-surface to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-24 bg-gradient-to-l from-surface to-transparent"
        />

        <div
          ref={trackRef}
          className="flex w-max gap-4 sm:gap-5 will-change-transform"
        >
          {trackItems.map((img, idx) => {
            const src = getStoragePublicUrl(img.storage_path)!;
            return (
              <Link
                key={`${img.id}-${idx}`}
                href="/galeri"
                aria-label={img.alt_text}
                className="group relative h-64 w-52 sm:h-80 sm:w-64 shrink-0 overflow-hidden rounded-2xl bg-muted shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={img.alt_text}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

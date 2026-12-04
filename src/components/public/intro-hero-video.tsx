"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function IntroHeroVideo() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.play().catch(() => {
      // Autoplay fallback if browser policy blocks playback
    });
  }, []);

  const handleEnded = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = video.duration;
    }
  };

  const handleIntroClick = () => {
    const now = Date.now();
    if (now - lastTapRef.current <= 400) {
      lastTapRef.current = 0;
      router.push("/admin");
      return;
    }
    lastTapRef.current = now;
  };

  return (
    <section
      aria-label="Tanıtım videosu"
      className="relative w-full overflow-hidden bg-canvas"
    >
      <div className="relative mx-auto max-w-6xl" onClick={handleIntroClick}>
        <video
          ref={videoRef}
          src="/media/ardaressmiintro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
          className="mx-auto block w-full max-h-[64vh] object-contain mix-blend-multiply select-none"
        />

        {/* Soft edge transitions blending video into canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-canvas to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-canvas to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-canvas to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-canvas to-transparent"
        />
      </div>
    </section>
  );
}

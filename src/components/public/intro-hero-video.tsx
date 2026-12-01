"use client";

import React, { useEffect, useRef } from "react";

export function IntroHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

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

  return (
    <section
      aria-label="Tanıtım videosu"
      className="relative w-full overflow-hidden bg-canvas"
    >
      <div className="relative mx-auto max-w-6xl">
        <video
          ref={videoRef}
          src="/media/ardaressmiintro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
          className="mx-auto block w-full max-h-[64vh] object-contain mix-blend-multiply"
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

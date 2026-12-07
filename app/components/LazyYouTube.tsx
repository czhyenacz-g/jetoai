"use client";

import { useState } from "react";
import type { YouTubeVideo } from "@/app/lib/youtube";

export function LazyYouTube({ video, title }: { video: YouTubeVideo; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
        <iframe
          src={`${video.embedUrl}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-surface"
      aria-label={`Přehrát video: ${title}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={video.thumbnailUrl}
        alt=""
        loading="lazy"
        width={480}
        height={360}
        className="aspect-video w-full object-cover opacity-90 transition group-hover:opacity-100"
      />
      <span className="absolute inset-0 grid place-items-center bg-black/25">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7-11-7Z" />
          </svg>
        </span>
      </span>
      <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
        YouTube · bez cookies
      </span>
    </button>
  );
}

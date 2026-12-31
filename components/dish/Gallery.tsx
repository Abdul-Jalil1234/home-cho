"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, UtensilsCrossed } from "lucide-react";

export default function Gallery({ images = [], video, name }: { images?: string[]; video?: string; name: string }) {
  const [active, setActive] = useState(0);
  const isVideo = !!video && active === images.length;
  const thumb = (selected: boolean) => `relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${selected ? "border-shop_light_green" : "border-transparent"}`;
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-shop_light_bg">
        {isVideo ? (
          <video src={video} controls playsInline preload="metadata" className="h-full w-full object-contain" aria-label={`Video of ${name}`} />
        ) : images[active] ? (
          <Image src={images[active]} alt={`${name}, photo ${active + 1}`} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        ) : (
          <UtensilsCrossed className="absolute inset-0 m-auto w-16 h-16 text-gray-300" aria-hidden />
        )}
      </div>
      {(images.length > 1 || video) && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} className={thumb(active === i)}>
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
          {video && (
            <button type="button" onClick={() => setActive(images.length)} aria-label="Play video" className={`${thumb(isVideo)} bg-dark-color`}>
              <Play className="m-auto w-6 h-6 text-white" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

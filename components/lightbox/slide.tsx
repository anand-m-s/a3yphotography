"use client";

import { memo, useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { THUMB_SIZES, type LightboxPhoto } from "@/components/lightbox/shared";

/**
 * One photo in the viewer. It starts with its blurred thumbnail, which the filmstrip has
 * loaded already, and loads the real photo once the visitor stays on it for a moment.
 */
export const Slide = memo(function Slide({
  photo,
  alt,
  active,
  zoomed,
  width,
  height,
  onRatio,
}: {
  photo: LightboxPhoto;
  alt: string;
  active: boolean;
  zoomed: boolean;
  width: number; // of the space for the photo
  height: number;
  onRatio: (id: string, ratio: number) => void;
}) {
  const [ratio, setRatio] = useState(0);
  const [wanted, setWanted] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // not while someone races through the filmstrip; the neighbours wait a little longer
  useEffect(() => {
    const timer = setTimeout(() => setWanted(true), active ? 80 : 300);
    return () => clearTimeout(timer);
  }, [active]);

  const measured = (value: number) => {
    setRatio(value);
    onRatio(photo.id, value);
  };

  // the size on screen, so no visitor downloads more than the screen can show
  const shown = Math.ceil(Math.min(width, height * ratio) * (zoomed ? 2 : 1));

  return (
    <>
      <Image
        src={photo.url}
        alt=""
        fill
        sizes={THUMB_SIZES}
        loading="eager"
        draggable={false}
        onLoad={({ currentTarget: img }) => measured(img.naturalWidth / img.naturalHeight || 1)}
        onError={() => measured(width / height || 1)}
        className={cn(
          "object-contain blur-[6px] transition-opacity duration-200",
          loaded && "opacity-0 delay-300"
        )}
      />
      {wanted && ratio > 0 && (
        <Image
          src={photo.url}
          alt={alt}
          fill
          sizes={`${shown}px`}
          loading="eager"
          fetchPriority={active ? "high" : "low"}
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={cn(
            "object-contain transition-opacity duration-300",
            loaded ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </>
  );
});

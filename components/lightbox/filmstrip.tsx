"use client";

import { memo, useRef, useState, type MouseEvent, type RefObject } from "react";
import Image from "next/image";
import { useGesture } from "@use-gesture/react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { THUMB_SIZES, clamp, glide, halt, type LightboxPhoto } from "@/components/lightbox/shared";

const WIDTH = 34;
const HEIGHT = 46;
const STEP = 38; // from one thumbnail to the next
const CENTER_GAP = 12; // extra space on both sides of the one in the center
const GLIDE_MS = 180; // how far the strip runs on after a flick

/** 1 in the center, 0 from the next thumbnail on. */
const nearness = (distance: number) => Math.max(0, 1 - Math.abs(distance));

const Thumb = memo(function Thumb({
  photo,
  index,
  active,
  position,
}: {
  photo: LightboxPhoto;
  index: number;
  active: boolean;
  position: MotionValue<number>;
}) {
  const x = useTransform(position, (p) => {
    const distance = index - p;
    return distance * STEP + clamp(distance, -1, 1) * CENTER_GAP - WIDTH / 2;
  });
  const scale = useTransform(position, (p) => 1 + 0.3 * nearness(index - p));
  const opacity = useTransform(position, (p) => 0.4 + 0.6 * nearness(index - p));

  return (
    <motion.button
      type="button"
      data-index={index}
      tabIndex={active ? 0 : -1} // the arrow keys change the photo, so one stop is enough
      aria-label={`Photo ${index + 1}`}
      aria-current={active}
      style={{ x, scale, opacity, width: WIDTH, height: HEIGHT, top: `calc(50% - ${HEIGHT / 2}px)` }}
      // the strip itself handles touch and mouse: a thumbnail can disappear while it is dragged
      className="pointer-events-none absolute left-1/2 overflow-hidden rounded-[5px] bg-white/10"
    >
      <Image
        src={photo.url}
        alt=""
        fill
        sizes={THUMB_SIZES}
        loading="eager"
        draggable={false}
        className="object-cover"
      />
    </motion.button>
  );
});

/**
 * A row of thumbnails with the current photo always in the center. "position" is the photo
 * in the center; between two photos it is a fraction. Only thumbnails on screen are rendered.
 */
export function Filmstrip({
  photos,
  index,
  position,
  scrubbing,
  width,
  onSelect,
  onScrub,
}: {
  photos: LightboxPhoto[];
  index: number;
  position: MotionValue<number>;
  scrubbing: RefObject<boolean>; // true while the visitor moves the strip, and while it glides
  width: number;
  onSelect: (index: number) => void; // tapped
  onScrub: (index: number) => void; // reached the center while the strip moves
}) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const last = photos.length - 1;
  const nearest = (value: number) => clamp(Math.round(value), 0, last);
  const [center, setCenter] = useState(() => nearest(position.get()));

  useMotionValueEvent(position, "change", (value) => {
    setCenter(nearest(value));
    if (scrubbing.current) onScrub(nearest(value));
  });

  /** Lets go of the strip: it glides on and stops with a photo exactly in the center. */
  const release = (target: number) => {
    glide(position, nearest(target), calm, () => {
      scrubbing.current = false;
    });
  };

  const grab = () => {
    halt(position);
    scrubbing.current = true;
  };

  useGesture(
    {
      onDrag: ({ first, last: ended, tap, canceled, movement: [mx], velocity: [vx], direction: [dx], xy: [x], memo }) => {
        if (tap) {
          const box = ref.current!.getBoundingClientRect();
          const distance = x - (box.left + box.width / 2);
          const steps = (distance - clamp(distance, -CENTER_GAP, CENTER_GAP)) / STEP;
          onSelect(nearest(position.get() + steps));
          return;
        }
        if (first) grab();
        const start: number = memo ?? position.get();
        const wanted = start - mx / STEP;
        const inside = clamp(wanted, 0, last);
        position.set(inside + (wanted - inside) * 0.3); // resists at both ends
        if (ended) release(canceled ? position.get() : position.get() - (dx * vx * GLIDE_MS) / STEP);
        return start;
      },
      onWheel: ({ event, first, last: ended, delta: [dx, dy] }) => {
        if (event.cancelable) event.preventDefault();
        if (first) grab();
        const moved = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        position.set(clamp(position.get() + moved / 60, 0, last));
        if (ended) release(position.get());
      },
    },
    { target: ref, eventOptions: { passive: false }, drag: { filterTaps: true } }
  );

  /** Keyboards and screen readers press the buttons themselves. */
  const handleClick = (e: MouseEvent) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
    if (button) onSelect(Number(button.dataset.index));
  };

  const half = Math.ceil(width / 2 / STEP) + 3;
  const from = Math.max(0, center - half);
  const visible = photos.slice(from, center + half + 1);

  return (
    <div
      ref={ref}
      role="group"
      aria-label="All photos"
      onClick={handleClick}
      className="relative h-16 w-full cursor-pointer touch-none overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
    >
      {visible.map((photo, i) => (
        <Thumb
          key={photo.id}
          photo={photo}
          index={from + i}
          active={from + i === index}
          position={position}
        />
      ))}
    </div>
  );
}

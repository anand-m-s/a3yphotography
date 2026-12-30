"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useGesture } from "@use-gesture/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Filmstrip } from "@/components/lightbox/filmstrip";
import { clamp, glide, halt, type LightboxPhoto } from "@/components/lightbox/shared";
import { Slide } from "@/components/lightbox/slide";
import { useModalFocus } from "@/components/use-modal-focus";
import { cn } from "@/lib/utils";

const GAP = 24; // between two photos
const FADE_MS = 250;
const IDLE_MS = 2500; // then the controls disappear, on devices with a mouse
const ZOOM = 2.5;
const MAX_ZOOM = 5;
const DOUBLE_TAP_MS = 300;
const FLICK_MS = 250;
const FAR = 12; // thumbnails; the strip skips the rest of a longer way

const roundButton =
  "flex cursor-pointer items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/80 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white";

/** The full-screen photo viewer of the gallery. */
export default function Lightbox({
  photos,
  startIndex,
  describe,
  onClose,
}: {
  photos: LightboxPhoto[];
  startIndex: number;
  describe: (index: number) => string;
  onClose: () => void;
}) {
  const count = photos.length;
  const calm = useReducedMotion();

  // The page counts on beyond both ends, so the last photo is followed by the first.
  const [page, setPage] = useState(startIndex);
  const wrap = (n: number) => ((n % count) + count) % count;
  const index = wrap(page);

  const track = useMotionValue(startIndex); // the page in view; a fraction between two photos
  const dragY = useMotionValue(0); // while the photo is pulled down to close the viewer
  const strip = useMotionValue(startIndex); // the photo in the center of the filmstrip
  const scrubbing = useRef(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useModalFocus(rootRef, true);

  /* ---------- size ---------- */

  const [stage, setStage] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const box = stageRef.current!;
    const measure = () => setStage({ width: box.clientWidth, height: box.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const ratios = useRef(new Map<string, number>());
  const rememberRatio = useCallback((id: string, ratio: number) => {
    ratios.current.set(id, ratio);
  }, []);

  /** Width and height of the current photo on screen, without zoom. */
  const photoSize = () => {
    const ratio = ratios.current.get(photos[index].id) ?? stage.width / stage.height;
    const width = Math.min(stage.width, stage.height * ratio);
    return { width, height: width / ratio };
  };

  /* ---------- zoom ---------- */

  const [zoomed, setZoomed] = useState(false);
  const scale = useMotionValue(1);
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);

  const settle = (value: MotionValue<number>, target: number) => glide(value, target, calm);

  /** Keeps the edges of a zoomed photo at the edges of the screen. */
  const limitPan = (x: number, y: number, s: number) => {
    const { width, height } = photoSize();
    const spareX = Math.max(0, (width * s - window.innerWidth) / 2);
    const overflowY = height * s - window.innerHeight;
    // the photo does not sit exactly in the middle of the screen, hence the margin
    const spareY = overflowY > 0 ? overflowY / 2 + 40 : 0;
    return [clamp(x, -spareX, spareX), clamp(y, -spareY, spareY)] as const;
  };

  /** From the middle of the photo. */
  const fromCenter = (x: number, y: number) => {
    const box = stageRef.current!.getBoundingClientRect();
    return [x - box.left - box.width / 2, y - box.top - box.height / 2] as const;
  };

  const zoomOut = () => {
    setZoomed(false);
    settle(scale, 1);
    settle(panX, 0);
    settle(panY, 0);
  };

  const zoomIn = (x: number, y: number) => {
    const [px, py] = fromCenter(x, y);
    const [toX, toY] = limitPan(-px * (ZOOM - 1), -py * (ZOOM - 1), ZOOM);
    setZoomed(true);
    settle(scale, ZOOM);
    settle(panX, toX);
    settle(panY, toY);
  };

  /* ---------- from photo to photo ---------- */

  const moveStrip = (target: number) => {
    scrubbing.current = false;
    const distance = target - strip.get();
    if (Math.abs(distance) > FAR) {
      halt(strip);
      strip.jump(target - Math.sign(distance) * FAR);
    }
    settle(strip, target);
  };

  const moveTrack = () => {
    trackRef.current!.style.transform = `translate3d(calc(${-track.get()} * (100% + ${GAP}px)), ${dragY.get()}px, 0)`;
  };
  useMotionValueEvent(track, "change", moveTrack);
  useMotionValueEvent(dragY, "change", moveTrack);

  const jumped = useRef(false);
  const placeTrack = useEffectEvent(() => {
    if (jumped.current) {
      halt(track);
      track.jump(page);
    }
    jumped.current = false;
    moveTrack();
  });
  // in the same frame as the new photo, so nothing flashes
  useLayoutEffect(() => placeTrack(), [page]);

  /** Shows any photo at once, without sliding. */
  const jumpTo = (target: number) => {
    if (target === index) return;
    if (zoomed) zoomOut();
    jumped.current = true;
    setPage(page + target - index);
  };

  const select = (target: number) => {
    jumpTo(target);
    moveStrip(target);
  };

  /** Slides to the next (1) or previous (-1) photo. */
  const step = (direction: 1 | -1) => {
    if (count < 2) return;
    const next = page + direction;
    if (calm) {
      select(wrap(next));
      return;
    }
    if (zoomed) zoomOut();
    // when someone is faster than the animation, it continues from the photo before
    if (Math.abs(next - track.get()) > 1) {
      halt(track);
      track.jump(page);
    }
    setPage(next);
    settle(track, next);
    moveStrip(wrap(next));
  };

  /* ---------- controls ---------- */

  const [controls, setControls] = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const overControls = useRef(false);

  /** Shows the controls, and with a mouse hides them again after a while. */
  const wake = () => {
    setControls(true);
    clearTimeout(idleTimer.current);
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    idleTimer.current = setTimeout(() => {
      const focused = rootRef.current?.querySelector(":focus-visible");
      if (!overControls.current && !focused) setControls(false);
    }, IDLE_MS);
  };

  const wakeOnOpen = useEffectEvent(wake);
  useEffect(() => {
    wakeOnOpen();
    return () => clearTimeout(idleTimer.current);
  }, []);

  /** For each group of controls: they stay while the mouse is on them. */
  const keepVisible = {
    onPointerEnter: (e: ReactPointerEvent) => {
      overControls.current = e.pointerType === "mouse";
    },
    onPointerLeave: () => {
      overControls.current = false;
    },
  };

  const controlClass = cn(
    "transition-opacity duration-300",
    controls ? "opacity-100" : "pointer-events-none opacity-0"
  );

  /* ---------- opening and closing ---------- */

  const [visible, setVisible] = useState(false);
  const closing = useRef(false);

  const fadeOut = () => {
    setVisible(false);
    setTimeout(onClose, FADE_MS);
  };

  // the Back button of the phone or browser closes the viewer
  const handlePopState = useEffectEvent(fadeOut);
  useEffect(() => {
    if (!window.history.state?.lightbox) window.history.pushState({ lightbox: true }, "");
    const listener = () => handlePopState();
    window.addEventListener("popstate", listener);
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => {
      window.removeEventListener("popstate", listener);
      cancelAnimationFrame(frame);
    };
  }, []);

  /** Goes back instead of only closing, so Back does not need an extra press afterwards. */
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (window.history.state?.lightbox) window.history.back();
    else fadeOut();
  };

  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    wake();
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(count - 1);
    else return;
    e.preventDefault();
  });

  useEffect(() => {
    const listener = (e: KeyboardEvent) => handleKey(e);
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", listener);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", listener);
    };
  }, []);

  /* ---------- touch and mouse on the photo ---------- */

  const lastTap = useRef({ time: 0, x: 0, y: 0 });

  const handleTap = (x: number, y: number, touch: boolean) => {
    if (!touch) {
      const { width, height } = photoSize();
      const [px, py] = fromCenter(x, y);
      const onPhoto = Math.abs(px) <= width / 2 && Math.abs(py) <= height / 2;
      if (zoomed) zoomOut();
      else if (onPhoto) zoomIn(x, y);
      else close();
      return;
    }

    const { time, x: lastX, y: lastY } = lastTap.current;
    const isDouble =
      performance.now() - time < DOUBLE_TAP_MS && Math.hypot(x - lastX, y - lastY) < 40;
    lastTap.current = { time: isDouble ? 0 : performance.now(), x, y };
    if (!isDouble) {
      setControls((shown) => !shown);
    } else if (zoomed) {
      zoomOut();
      setControls(true);
    } else {
      zoomIn(x, y);
      setControls(false);
    }
  };

  /** Puts a half-finished swipe back in its place. */
  const settleBack = () => {
    settle(track, page);
    settle(strip, index);
    settle(dragY, 0);
  };

  type Drag = { mode: "pan" | "swipe" | "dismiss"; x: number; y: number };

  useGesture(
    {
      onDrag: ({ first, last, tap, canceled, pinching, cancel, event, movement: [mx, my], velocity: [vx, vy], direction: [dx], xy: [x, y], elapsedTime, memo }) => {
        if (pinching) {
          cancel();
          return;
        }
        if (tap) {
          handleTap(x, y, (event as PointerEvent).pointerType !== "mouse");
          return;
        }

        let drag = memo as Drag | undefined;
        if (first || !drag) {
          scrubbing.current = false;
          if (zoomed) {
            halt(panX);
            halt(panY);
            drag = { mode: "pan", x: panX.get(), y: panY.get() };
          } else if (Math.abs(mx) >= Math.abs(my)) {
            halt(track);
            halt(strip);
            drag = { mode: "swipe", x: track.get() - page, y: 0 };
          } else {
            halt(dragY);
            drag = { mode: "dismiss", x: 0, y: 0 };
          }
        }

        if (drag.mode === "pan") {
          const [toX, toY] = limitPan(drag.x + mx, drag.y + my, scale.get());
          panX.set(toX);
          panY.set(toY);
        } else if (drag.mode === "swipe") {
          if (count < 2) return drag;
          const moved = clamp(drag.x - mx / (stage.width + GAP), -1, 1);
          track.set(page + moved);
          strip.set(index + moved);
          if (last) {
            // a busy phone can report no speed at the end, so a short, quick swipe counts too
            const fast = vx > 0.3 && Math.sign(dx) === Math.sign(mx);
            const flicked = Math.abs(mx) > 10 && (fast || elapsedTime < FLICK_MS);
            if (!canceled && (Math.abs(moved) > 0.5 || flicked)) step(mx < 0 ? 1 : -1);
            else settleBack();
          }
        } else {
          dragY.set(my);
          if (last) {
            if (!canceled && (Math.abs(my) > 120 || (vy > 0.5 && Math.abs(my) > 30))) close();
            else settleBack();
          }
        }
        return drag;
      },
      onPinchStart: () => {
        scrubbing.current = false;
        settleBack();
        [scale, panX, panY].forEach(halt);
      },
      onPinch: ({ origin: [ox, oy], offset: [s], first, last, memo }) => {
        const [px, py] = fromCenter(ox, oy);
        const start = first || !memo
          ? { s: scale.get(), x: panX.get(), y: panY.get(), px, py }
          : (memo as { s: number; x: number; y: number; px: number; py: number });

        // the point between the fingers stays between the fingers
        const [toX, toY] = limitPan(
          px - ((start.px - start.x) * s) / start.s,
          py - ((start.py - start.y) * s) / start.s,
          s
        );
        scale.set(s);
        panX.set(toX);
        panY.set(toY);
        if (s > 1.05) {
          setZoomed(true);
          setControls(false);
        }
        if (last && s <= 1.05) {
          zoomOut();
          setControls(true);
        }
        return start;
      },
    },
    {
      target: gestureRef,
      eventOptions: { passive: false },
      drag: { filterTaps: true },
      pinch: { scaleBounds: { min: 1, max: MAX_ZOOM }, from: () => [scale.get(), 0] },
    }
  );

  const backdrop = useTransform(dragY, (y) => clamp(1 - Math.abs(y) / 500, 0.3, 1));

  const pages = count > 1 ? [page - 1, page, page + 1] : [page];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      tabIndex={-1}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") wake();
      }}
      className={cn(
        "fixed inset-0 z-[9999] touch-none overflow-hidden overscroll-none text-white transition-opacity ease-out focus:outline-none",
        visible ? "opacity-100" : "opacity-0",
        !controls && "cursor-none"
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <motion.div className="absolute inset-0 bg-black" style={{ opacity: backdrop }} />

      <p className="sr-only" aria-live="polite">
        Photo {index + 1} of {count}
      </p>

      {/* the photo; on low screens, such as a phone on its side, it uses the full height */}
      <div
        ref={gestureRef}
        className={cn("absolute inset-0 touch-none select-none", controls && "cursor-default")}
      >
        <div
          ref={stageRef}
          className="absolute inset-x-0 top-16 bottom-28 md:top-5 md:bottom-24 [@media(max-height:500px)]:inset-y-0"
        >
          <motion.div className="h-full w-full" style={{ x: panX, y: panY, scale }}>
            <div ref={trackRef} className="relative h-full w-full">
              {stage.width > 0 &&
                pages.map((p) => {
                  const photo = photos[wrap(p)];
                  return (
                    <div
                      key={p}
                      aria-hidden={p !== page}
                      className="absolute inset-y-0 w-full"
                      style={{ left: `calc(${p} * (100% + ${GAP}px))` }}
                    >
                      <Slide
                        photo={photo}
                        alt={describe(wrap(p))}
                        active={p === page}
                        zoomed={zoomed && p === page}
                        width={stage.width}
                        height={stage.height}
                        onRatio={rememberRatio}
                      />
                    </div>
                  );
                })}
            </div>
          </motion.div>
        </div>
      </div>

      <div
        {...keepVisible}
        className={cn(controlClass, "absolute top-4 left-4 md:top-6 md:left-6")}
      >
        <p
          aria-hidden
          className="flex h-11 items-center rounded-full border border-white/10 bg-black/60 px-4 text-[13px] tracking-[0.15em] tabular-nums backdrop-blur-md"
        >
          {String(index + 1).padStart(String(count).length, "0")}
          <span className="ml-2 text-white/50">/ {count}</span>
        </p>
      </div>

      <button
        type="button"
        aria-label="Close"
        onClick={close}
        {...keepVisible}
        className={cn(roundButton, controlClass, "absolute top-4 right-4 h-11 w-11 md:top-6 md:right-6")}
      >
        <X className="h-5 w-5" strokeWidth={1.5} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => step(-1)}
            {...keepVisible}
            className={cn(
              roundButton,
              controlClass,
              "absolute top-1/2 left-6 hidden h-12 w-12 -translate-y-1/2 md:flex"
            )}
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={1.25} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => step(1)}
            {...keepVisible}
            className={cn(
              roundButton,
              controlClass,
              "absolute top-1/2 right-6 hidden h-12 w-12 -translate-y-1/2 md:flex"
            )}
          >
            <ChevronRight className="h-6 w-6" strokeWidth={1.25} />
          </button>

          <div
            {...keepVisible}
            className={cn(
              controlClass,
              "absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto max-w-4xl md:bottom-3"
            )}
          >
            <Filmstrip
              photos={photos}
              index={index}
              position={strip}
              scrubbing={scrubbing}
              width={Math.min(stage.width, 896)}
              onSelect={select}
              onScrub={jumpTo}
            />
            <span aria-hidden className="mx-auto mt-1 block h-1 w-1 rounded-full bg-[#d71921]" />
          </div>
        </>
      )}
    </div>
  );
}

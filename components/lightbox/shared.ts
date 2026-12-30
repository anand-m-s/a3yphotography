import { animate, type MotionValue } from "motion/react";

export type LightboxPhoto = { id: string; url: string };

/** The filmstrip and the blurred previews use the same small file, so it loads only once. */
export const THUMB_SIZES = "64px";

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// An animation that was just stopped can still report its end a moment later. The library then
// forgets the one that replaced it, and value.stop() does nothing. So they are kept here.
const running = new WeakMap<MotionValue<number>, { stop: () => void }>();

/** Stops a value where it is now. */
export function halt(value: MotionValue<number>) {
  running.get(value)?.stop();
  running.delete(value);
}

/** Moves a value smoothly, without bouncing, or at once for people who prefer less motion. */
export function glide(
  value: MotionValue<number>,
  target: number,
  calm: boolean | null,
  onDone?: () => void
) {
  halt(value);
  if (calm) {
    value.jump(target);
    onDone?.();
    return;
  }
  const animation = animate(value, target, {
    type: "spring",
    bounce: 0,
    visualDuration: 0.35,
    onComplete: () => {
      if (running.get(value) !== animation) return; // replaced in the meantime
      running.delete(value);
      onDone?.();
    },
  });
  running.set(value, animation);
}

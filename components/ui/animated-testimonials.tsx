"use client";

import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";

type Testimonial = {
  quote: string;
  name: string;
  src: string;
  designation?: string;
};

const swipeThreshold = 80; // px

// A review shows up to 6 lines. A longer one shows 5 and "Read more", which is as high as one
// line, so both take the same space and no height has to be reserved for the longest review.
const maxLines = 6;

const fadeIn = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.2, ease: "easeInOut" },
} as const;

export const AnimatedTestimonials = ({
  testimonials,
  autoplay = false,
}: {
  testimonials: Testimonial[];
  autoplay?: boolean;
}) => {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);

  // height of the whole active review, and of one line of it; unknown until it is on screen
  const textRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ full: number; line: number } | null>(null);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;

    const observer = new ResizeObserver(() =>
      setSize({
        full: text.offsetHeight,
        line: parseFloat(getComputedStyle(text).lineHeight),
      })
    );
    observer.observe(text);
    return () => observer.disconnect();
  }, []);

  const isLong = size !== null && size.full > size.line * (maxLines + 0.5);
  const textHeight = size && (isLong && !expanded ? size.line * (maxLines - 1) : size.full);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number } }
  ) => {
    if (info.offset.x < -swipeThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold) {
      handlePrev();
    }
  };


  const handleNext = useCallback(() => {
    setExpanded(false);
    setActive((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const handlePrev = () => {
    setExpanded(false);
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const isActive = (index: number) => index === active;

  useEffect(() => {
    if (autoplay && !expanded) {
      const interval = setInterval(handleNext, 5000);
      return () => clearInterval(interval);
    }
  }, [autoplay, expanded, handleNext]);

  // ✅ deterministic rotation (no Math.random → no hydration mismatch)
  const getRotateForIndex = (index: number) => {
    const rotations = [-8, 5, -4, 7, -6, 3];
    return rotations[index % rotations.length];
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-sm px-4 pt-20 pb-8 font-sans antialiased md:max-w-4xl md:px-8 lg:px-12">
      <div className="relative grid grid-cols-1 gap-20 md:grid-cols-2">
        <div>
          <div className="relative h-80 w-full">
            <AnimatePresence>
              {testimonials.map((testimonial, index) => (

                <motion.div
                  key={index}
                  aria-hidden={!isActive(index)}
                  drag={isActive(index) ? "x" : false}   // 👈 only active card draggable
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={handleDragEnd}
                  initial={{
                    opacity: 0,
                    scale: 0.9,
                    z: -100,
                    rotate: getRotateForIndex(index),
                  }}
                  animate={{
                    opacity: isActive(index) ? 1 : 0.7,
                    scale: isActive(index) ? 1 : 0.95,
                    z: isActive(index) ? 0 : -100,
                    rotate: isActive(index) ? 0 : getRotateForIndex(index),
                    zIndex: isActive(index)
                      ? 40
                      : testimonials.length + 2 - index,
                    y: isActive(index) ? [0, -80, 0] : 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.9,
                    z: 100,
                    rotate: getRotateForIndex(index),
                  }}
                  transition={{
                    duration: 0.4,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 origin-bottom touch-pan-y cursor-pointer"
                >

                  <Image
                    src={testimonial.src}
                    alt={`Photo shared by ${testimonial.name}`}
                    width={500}
                    height={500}
                    draggable={false}
                    className="h-full w-full rounded-3xl object-cover object-center"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col justify-between py-2">
          <div>
            <div aria-live="polite">
              <motion.h3
                key={`name-${active}`}
                {...fadeIn}
                className="text-2xl font-bold text-black dark:text-white"
              >
                {testimonials[active].name}
              </motion.h3>

              {/* designation removed from UI */}

              <p className="sr-only">{testimonials[active].quote}</p>
            </div>

            {/* The height follows the review. On phones it never goes below 3 lines, so the
                arrows stay close to the same place; from md on the photo is always higher. */}
            <div
              data-review-text
              style={textHeight === null ? undefined : { height: textHeight, maxHeight: "none" }}
              className={cn(
                "mt-2 min-h-21 max-h-42 overflow-hidden transition-[height] duration-300 ease-in-out md:min-h-0",
                isLong && !expanded && "[mask-image:linear-gradient(to_bottom,black_60%,transparent)]"
              )}
            >
              <div ref={textRef} className="text-lg">
                <motion.p
                  key={active}
                  {...fadeIn}
                  aria-hidden="true"
                  className="text-gray-500 dark:text-neutral-300"
                >
                  {testimonials[active].quote.split(" ").map((word, index) => (
                    <motion.span
                      key={index}
                      initial={{
                        filter: "blur(10px)",
                        opacity: 0,
                        y: 5,
                      }}
                      animate={{
                        filter: "blur(0px)",
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        duration: 0.2,
                        ease: "easeInOut",
                        delay: 0.02 * index,
                      }}
                      className="inline-block"
                    >
                      {word}&nbsp;
                    </motion.span>
                  ))}
                </motion.p>
              </div>
            </div>

            {/* opens and closes together with the text above */}
            <div
              className={cn(
                "overflow-hidden transition-[height] duration-300 ease-in-out",
                isLong ? "h-7" : "h-0"
              )}
            >
              {isLong && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                  className="block h-7 cursor-pointer -outline-offset-2 text-sm underline underline-offset-4 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {expanded ? "Show less" : "Read more"}
                </button>
              )}
            </div>
          </div>


          <div className="flex items-center justify-between mt-4 md:mt-0 md:pt-12">
            <p className="text-xs text-muted-foreground md:hidden">
              Swipe left or right to see more
            </p>
            <div className="flex gap-4">
            <button
              type="button"
              aria-label="Previous review"
              onClick={handlePrev}
              className="cursor-pointer group/button flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800"
            >
              <IconArrowLeft className="h-5 w-5 text-black transition-transform duration-300 group-hover/button:rotate-12 dark:text-neutral-400" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={handleNext}
              className="cursor-pointer group/button flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800"
            >
              <IconArrowRight className="h-5 w-5 text-black transition-transform duration-300 group-hover/button:-rotate-12 dark:text-neutral-400" />
            </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </MotionConfig>
  );
};

"use client";

import { cn } from "@/lib/utils";
import { motion, stagger, useAnimate, useInView } from "motion/react";
import { useEffect } from "react";

/** Decoration only: screen readers would spell the letters, so give them the text separately. */
export const TypewriterEffect = ({
  words,
  className,
  onComplete,
  speed,
}: {
  words: { text: string; className?: string }[];
  className?: string;
  onComplete?: () => void;
  speed?:number;
}) => {
  const wordsArray = words.map((word) => ({
    ...word,
    chars: word.text.split(""),
  }));

  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true });

  useEffect(() => {
    if (!isInView) return;

   const charDelay = speed??0.035
   const controls = animate(
      "[data-char]",
      { opacity: 1, y: 0 },
      {
        duration: 0.25,
        delay: stagger(charDelay),
        ease: "easeOut",
      }
    );

    controls.then(()=>{
      onComplete?.()
    })
  }, [isInView]);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex justify-center text-3xl md:text-5xl font-bold",
        className
      )}
    >
      <span className="inline-flex items-end">
        <motion.span
          ref={scope}
          className="inline-flex flex-wrap"
        >
          {wordsArray.map((word, wi) => (
            <span key={wi} className="inline-flex">
              {word.chars.map((char, ci) => (
                <motion.span
                  key={ci}
                  data-char
                  initial={{ opacity: 0, y: "0.25em" }}
                  className={cn(
                    "inline-block will-change-transform",
                    word.className
                  )}
                >
                  {char}
                </motion.span>
              ))}
              &nbsp;
            </span>
          ))}
        </motion.span>
      </span>
    </div>
  );
};

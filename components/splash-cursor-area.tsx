"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// WebGL only works in the browser, so this file is never needed on the server
const SplashCursor = dynamic(() => import("@/components/SplashCursor"), { ssr: false });

/** For useSyncExternalStore: whether the device matches a media query. */
const device = (query: string) => ({
  subscribe: (onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  },
  matches: () => window.matchMedia(query).matches,
});

// both respect visitors who asked their device for less movement
const ANY_DEVICE = device("(prefers-reduced-motion: no-preference)");
const MOUSE_ONLY = device(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
);

/**
 * Fluid trail behind the mouse that fills its parent and stays inside it.
 * On phones and tablets nothing is loaded or listened to, unless `allowTouch` is set.
 * The parent needs `relative isolate overflow-clip`, and its content `relative z-10`.
 * Use `overflow-clip`, not `overflow-hidden`: that one would stop the canvas from sticking.
 */
export function SplashCursorArea({
  theme,
  behindText = false,
  clickSplash = !behindText,
  allowTouch = false,
}: {
  /** Background behind the effect. Follows the site theme when left out. */
  theme?: "dark" | "light";
  /** Softer colours and no splash, so that text on top stays readable. */
  behindText?: boolean;
  /** Burst on a click or tap. Much stronger than the trail. */
  clickSplash?: boolean;
  /** Also run on phones and tablets, in a lighter version. */
  allowTouch?: boolean;
}) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const { resolvedTheme } = useTheme();
  const { subscribe, matches } = allowTouch ? ANY_DEVICE : MOUSE_ONLY;
  const allowed = useSyncExternalStore(subscribe, matches, () => false);

  // load it only once the section is really on screen, so that it never competes with
  // the first photo of the page and the opening sweep is not played unseen
  useEffect(() => {
    const area = areaRef.current;
    if (!allowed || seen || !area) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(area);
    return () => observer.disconnect();
  }, [allowed, seen]);

  const show = allowed && seen; // never true on the server
  const touch = show && window.matchMedia("(pointer: coarse)").matches;
  const light = theme ? theme === "light" : resolvedTheme === "light";
  // Colour covers more on a white page. On a phone every scroll starts with a tap, and so
  // with a splash.
  const textStrength = light ? 0.08 : 0.35;
  const strength = behindText ? textStrength : touch ? 0.36 : 0.6;

  return (
    <div
      ref={areaRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-clip"
    >
      {show && (
        // never taller than the screen: a canvas as long as a whole page is too much for phones
        <div className="sticky top-0 h-lvh max-h-full">
          <SplashCursor
            contained
            zIndex={0}
            intro={true}
            quality={touch ? "low" : "medium"}
            size={touch ? 0.4 : 1}
            intensity={strength}
            clickSplash={clickSplash}
            theme={light ? "light" : "dark"}
          />
        </div>
      )}
    </div>
  );
}

"use client";

import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

const icon = "size-4 stroke-[1.75]";

// Sonner's own styles sit outside Tailwind's layers and would win, hence the "!" on the classes below.
export function SonnerProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "light" ? "light" : "dark"}
      position="top-right"
      // the top offsets keep toasts below the fixed navigation bar
      offset={{ top: 88, right: 24 }}
      // sonner uses this up to 600px wide, where toasts fill the width
      mobileOffset={{ top: 84, left: 16, right: 16 }}
      swipeDirections={["right", "left", "top"]}
      duration={3500}
      visibleToasts={3}
      gap={10}
      className="font-sans!"
      icons={{
        success: <CircleCheck className={`${icon} text-emerald-600 dark:text-emerald-400`} />,
        error: <CircleAlert className={`${icon} text-red-600 dark:text-red-400`} />,
        warning: <TriangleAlert className={`${icon} text-amber-600 dark:text-amber-400`} />,
        info: <Info className={`${icon} text-sky-600 dark:text-sky-400`} />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "gap-2.5! rounded-2xl! px-4! py-3.5! backdrop-blur-md! " +
            "border-black/10! bg-white/85! text-neutral-900! shadow-lg! shadow-black/5! " +
            "dark:border-white/10! dark:bg-neutral-900/85! dark:text-neutral-100! dark:shadow-black/40! " +
            "focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-foreground!",
          title: "text-[13px]! leading-snug! font-medium! tracking-tight!",
          description: "text-xs! leading-relaxed! text-neutral-600! dark:text-neutral-400!",
          actionButton: "rounded-full! px-3!",
          cancelButton: "rounded-full! px-3!",
        },
      }}
    />
  );
}

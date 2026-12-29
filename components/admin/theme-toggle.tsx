"use client";

import type { ReactNode } from "react";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "next-themes";

type ThemeToggleProps = {
  className?: string;
  /** shown beside the icon */
  children?: ReactNode;
};

/** Switches the dashboard between light and dark; the choice is shared with the website. */
export function ThemeToggle({ className, children }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Switch theme"
      className={className}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="relative h-5 w-5 shrink-0">
        <IconSun className="absolute inset-0 h-5 w-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
        <IconMoon className="absolute inset-0 h-5 w-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
      </span>
      {children}
    </button>
  );
}

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconLogout, IconMenu2, IconX, type Icon } from "@tabler/icons-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ThemeToggle } from "@/components/admin/theme-toggle";
import { useModalFocus } from "@/components/use-modal-focus";
import { cn } from "@/lib/utils";

type MobileMenuProps = {
  brand: ReactNode;
  links: { label: string; href: string; icon: Icon }[];
  onLogout?: () => void;
};

const iconButton =
  "-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-neutral-800 transition-colors hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10";
const item =
  "flex w-full items-center gap-3 rounded-full px-4 py-3 text-base font-medium transition-colors";
const idle =
  "text-neutral-700 hover:bg-black/5 active:bg-black/10 dark:text-neutral-300 dark:hover:bg-white/10 dark:active:bg-white/15";

/** The top bar and slide-out menu of the dashboard on phones. */
export function MobileMenu({ brand, links, onLogout }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useModalFocus(drawerRef, open);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    // A phone turned on its side can be wide enough for the desktop sidebar.
    const wide = window.matchMedia("(min-width: 768px)");

    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    wide.addEventListener("change", close);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", handleKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <div className="shrink-0 md:hidden">
      <header className="flex h-14 items-center justify-between border-b border-black/10 px-4 dark:border-white/10 dark:bg-neutral-900">
        {brand}
        <div className="flex items-center">
          <ThemeToggle className={cn(iconButton, "mr-0")} />
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={open}
            className={iconButton}
            onClick={() => setOpen(true)}
          >
            <IconMenu2 className="h-6 w-6" />
          </button>
        </div>
      </header>

      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {open && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[90] touch-none bg-black/60 backdrop-blur-sm"
              onClick={close}
            />
          )}
          {open && (
            <motion.div
              key="drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              tabIndex={-1}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className="fixed inset-y-0 right-0 z-[100] flex w-[80vw] max-w-[300px] flex-col overflow-hidden rounded-l-3xl border-l border-black/10 bg-white shadow-2xl outline-none dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-black/10 px-4 dark:border-white/10">
                <span className="pl-4 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                  Menu
                </span>
                <button
                  type="button"
                  aria-label="Close menu"
                  className={iconButton}
                  onClick={close}
                >
                  <IconX className="h-6 w-6" />
                </button>
              </div>

              <nav
                aria-label="Dashboard"
                className="flex-1 overflow-y-auto overscroll-contain p-3"
              >
                <ul className="flex flex-col gap-1">
                  {links.map(({ label, href, icon: LinkIcon }) => {
                    const active = pathname === href;
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          prefetch={false}
                          aria-current={active ? "page" : undefined}
                          onClick={close}
                          className={cn(
                            item,
                            active
                              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                              : idle
                          )}
                        >
                          <LinkIcon className="h-5 w-5 shrink-0" />
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {onLogout && (
                <div className="shrink-0 border-t border-black/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-white/10">
                  <button
                    type="button"
                    className={cn(item, idle, "cursor-pointer")}
                    onClick={() => {
                      close();
                      onLogout();
                    }}
                  >
                    <IconLogout className="h-5 w-5 shrink-0" />
                    Logout
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}

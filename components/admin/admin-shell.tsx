"use client";

import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import {
  IconAdjustmentsHeart,
  IconArrowLeft,
  IconCalendarEvent,
  IconCategory,
  IconFileImport,
  IconLayoutDashboard,
} from "@tabler/icons-react";
import { motion } from "motion/react";
import { forgetThisDevice } from "@/lib/push-client";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";


type AdminShellProps = {
  children: React.ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  const [open, setOpen] = useState(false);


  const router = useRouter();
  const pathname = usePathname();


  const handleLogout = async () => {
    try {
      setOpen(false);
      await forgetThisDevice(); // while still logged in, so the server may remove it
      await fetch("/api/admin/logout", { method: "POST" });
      toast.success("logout")
    } catch (e) {
      console.error("Logout failed", e);
    } finally {
      router.replace("/author/login");
    }
  };

  const links = [
    {
      label: "Dashboard",
      href: "/author",
      icon: (
        <IconLayoutDashboard className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
      ),
    },
    {
      label: "Bookings",
      href: "/author/bookings",
      icon: (
        <IconCalendarEvent className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
      ),
    },
    {
      label: "Categories",
      href: "/author/categories", // adjust to your route
      icon: (
        <IconCategory className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
      ),
    },
    {
      label: "Images",
      href: "/author/images",
      icon: (
        <IconFileImport className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
      ),
    },
    {
      label: "Testimonials",
      href: "/author/testimonials",
      icon: (
        <IconAdjustmentsHeart className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
      ),
    },

  ];

  return (
    <div
      className={cn(
        "mx-auto flex w-full  flex-1 flex-col rounded-md border border-neutral-200 bg-gray-100 md:flex-row dark:border-neutral-700 dark:bg-neutral-800",
        "h-screen",
        // the usual grey for small text is too faint on the grey background here
        "[--muted-foreground:var(--color-neutral-600)] dark:[--muted-foreground:var(--color-neutral-400)]"
      )}
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} className="px-1" />
              ))}

              {pathname !== "/author/login" && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer flex items-center gap-2 px-1 py-2 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-700 text-left mt-4"
                >
                  <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />
                  <span className="text-sm text-neutral-800 dark:text-neutral-100">
                    Logout
                  </span>
                </button>
              )}
            </div>

          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main admin content area */}
      <main className="flex flex-1 overflow-y-auto">
        <div className="flex h-full w-full flex-1 flex-col gap-4 rounded-tl-2xl  border-neutral-200  p-4 md:p-8 dark:border-neutral-700 dark:bg-neutral-900">
          {children}
        </div>
      </main>
    </div>
  );
}

const LogoImage = () => (
  <Image
    src="/icons/icon-192.png"
    alt=""
    width={28}
    height={28}
    loading="eager"
    className="h-7 w-7 shrink-0 rounded-full object-cover"
  />
);

const Logo = () => {
  return (
    <Link
      href="/author"
      className="relative z-20 flex h-9 items-center gap-3 text-black dark:text-white"
    >
      <LogoImage />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col whitespace-pre leading-none"
      >
        <span className="font-serif text-lg leading-none tracking-[0.2em]">A3Y</span>
        <span className="mt-0.5 text-[9px] tracking-[0.35em] text-neutral-600 dark:text-neutral-300">
          PHOTOGRAPHY
        </span>
      </motion.span>
    </Link>
  );
};

const LogoIcon = () => {
  return (
    <Link
      href="/author"
      aria-label="A3Y Photography dashboard"
      className="relative z-20 flex h-9 items-center"
    >
      <LogoImage />
    </Link>
  );
};

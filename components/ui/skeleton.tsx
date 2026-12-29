import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** A grey shape that holds the place of something that is still loading. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div aria-hidden="true" className={cn("skeleton-shimmer max-w-full rounded-md", className)} {...props} />
  );
}

"use client";

import { useState } from "react";
import { IconArrowDown, IconArrowUp } from "@tabler/icons-react";
import { PackageEditor } from "@/components/admin/package-editor";
import { usePackages } from "@/components/admin/use-packages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/packages";
import { cn } from "@/lib/utils";

const skeleton = (
  <div className="grid gap-3">
    {Array.from({ length: 3 }, (_, i) => (
      <Skeleton key={i} className="h-44" />
    ))}
  </div>
);

export default function PackagesPage() {
  const { packages, failed, add, update, toggle, move, remove } = usePackages();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState("");

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Packages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown in this order on the services page and in the booking form.
          </p>
        </div>
        {!failed && !adding && (
          <Button disabled={!packages} onClick={() => setAdding(true)}>
            Add package
          </Button>
        )}
      </div>

      {adding && <PackageEditor onSave={add} onClose={() => setAdding(false)} />}

      {!packages && (
        <p role="status" className={failed ? "text-sm text-muted-foreground" : "sr-only"}>
          {failed
            ? "The packages could not be loaded. Please reload the page."
            : "Loading packages..."}
        </p>
      )}
      {!packages && !failed && skeleton}

      {packages?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No packages yet. Visitors can still send a request with “Something else”.
        </p>
      )}

      {packages && packages.length > 0 && (
        <ul className="grid gap-3">
          {packages.map((pkg, index) =>
            pkg._id === editing ? (
              <li key={pkg._id}>
                <PackageEditor
                  pkg={pkg}
                  onSave={(input) => update(pkg._id, input)}
                  onClose={() => setEditing("")}
                />
              </li>
            ) : (
              <li key={pkg._id} className="rounded-md border border-border bg-background p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className={cn("min-w-0", !pkg.active && "opacity-60")}>
                    <h2 className="font-medium break-words">{pkg.title}</h2>
                    <p className="text-sm">
                      {pkg.duration} · {formatPrice(pkg)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
                      pkg.active
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                        : "bg-neutral-500/15 text-neutral-700 dark:text-neutral-300"
                    )}
                  >
                    {pkg.active ? "Visible" : "Hidden"}
                  </span>
                </div>

                <ul
                  className={cn(
                    "mt-2 space-y-1 text-sm break-words text-muted-foreground",
                    !pkg.active && "opacity-60"
                  )}
                >
                  {pkg.features.map((feature, i) => (
                    <li key={i}>• {feature}</li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <Button
                      size="icon-sm"
                      variant="outline"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      aria-label={`Move ${pkg.title} up`}
                    >
                      <IconArrowUp />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      disabled={index === packages.length - 1}
                      onClick={() => move(index, 1)}
                      aria-label={`Move ${pkg.title} down`}
                    >
                      <IconArrowDown />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggle(pkg)}
                      aria-label={`${pkg.active ? "Hide" : "Show"} ${pkg.title}`}
                    >
                      {pkg.active ? "Hide" : "Show"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(pkg._id)}
                      aria-label={`Edit ${pkg.title}`}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => remove(pkg)}
                      aria-label={`Delete ${pkg.title}`}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}

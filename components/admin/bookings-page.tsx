"use client";

import { useState, type ReactNode } from "react";
import { BookingEditor } from "@/components/admin/booking-editor";
import { useBookings } from "@/components/admin/use-bookings";
import { Button } from "@/components/ui/button";
import type { SavedBooking } from "@/lib/booking";

/** Heading, "Add booking" and loading state, shared by the dashboard and the bookings page. */
export function BookingsPage({
  title,
  children,
}: {
  title: string;
  children: (bookings: SavedBooking[], actions: ReturnType<typeof useBookings>) => ReactNode;
}) {
  const store = useBookings();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {store.bookings && !adding && <Button onClick={() => setAdding(true)}>Add booking</Button>}
      </div>

      {adding && <BookingEditor onSave={store.add} onClose={() => setAdding(false)} />}

      {store.bookings ? (
        children(store.bookings, store)
      ) : (
        <p role="status" className="text-sm text-muted-foreground">
          {store.failed
            ? "The bookings could not be loaded. Please reload the page."
            : "Loading bookings..."}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { BookingList } from "@/components/admin/booking-list";
import { BookingsPage } from "@/components/admin/bookings-page";
import { Button } from "@/components/ui/button";
import { BOOKING_STATUSES, type BookingStatus } from "@/lib/booking";

const FILTERS = ["all", ...BOOKING_STATUSES] as const;

export default function AllBookingsPage() {
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");

  return (
    <BookingsPage title="Bookings">
      {(bookings, actions) => {
        const matching = (option: typeof filter) =>
          option === "all" ? bookings : bookings.filter((b) => b.status === option);

        return (
          <div className="space-y-4">
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
              {FILTERS.map((option) => (
                <Button
                  key={option}
                  size="sm"
                  variant={option === filter ? "default" : "outline"}
                  aria-pressed={option === filter}
                  onClick={() => setFilter(option)}
                  className="capitalize"
                >
                  {option} ({matching(option).length})
                </Button>
              ))}
            </div>
            <BookingList
              bookings={matching(filter)}
              actions={actions}
              empty={filter === "all" ? "No bookings yet." : `No ${filter} bookings.`}
            />
          </div>
        );
      }}
    </BookingsPage>
  );
}

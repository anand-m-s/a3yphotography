"use client";

import { useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { statusColors } from "@/components/admin/booking-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { calendarDay, formatDay, type SavedBooking } from "@/lib/booking";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cardClass = "rounded-2xl border border-border bg-background/80 p-4 shadow-sm sm:p-6";

/** Has the size of the calendar in a month of five weeks. */
export function BookingCalendarSkeleton() {
  return (
    <div className={cardClass}>
      <div className="mb-4 flex h-8 items-center justify-center">
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} aria-hidden="true" className="pb-1 text-xs text-muted-foreground">
            {day}
          </span>
        ))}
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="flex h-10 items-center justify-center">
            <Skeleton className="size-7" />
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-border pt-4">
        <Skeleton className="my-0.5 h-4 w-32" />
        <Skeleton className="mt-2 mb-0.5 h-4 w-48" />
      </div>
    </div>
  );
}

/** A month with its appointments. Choosing a day shows who is booked. */
export function BookingCalendar({ bookings }: { bookings: SavedBooking[] }) {
  const today = calendarDay();
  const [month, setMonth] = useState(today.slice(0, 7)); // YYYY-MM
  const [selected, setSelected] = useState(today);

  const byDay = new Map<string, SavedBooking[]>();
  for (const booking of bookings) {
    if (booking.status === "cancelled") continue;
    byDay.set(booking.date, [...(byDay.get(booking.date) ?? []), booking]);
  }

  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const index = first.getUTCMonth();
  const blanks = (first.getUTCDay() + 6) % 7; // the week starts on Monday
  const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const days = Array.from(
    { length },
    (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`
  );
  const move = (by: number) =>
    setMonth(new Date(Date.UTC(year, index + by, 1)).toISOString().slice(0, 7));

  const chosen = byDay.get(selected) ?? [];

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <Button size="icon-sm" variant="ghost" onClick={() => move(-1)} aria-label="Previous month">
          <IconChevronLeft />
        </Button>
        <p aria-live="polite" className="text-sm font-medium">
          {first.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}
        </p>
        <Button size="icon-sm" variant="ghost" onClick={() => move(1)} aria-label="Next month">
          <IconChevronRight />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((day) => (
          <span key={day} aria-hidden="true" className="pb-1 text-xs text-muted-foreground">
            {day}
          </span>
        ))}
        {days.map((day, i) => {
          const count = byDay.get(day)?.length ?? 0;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelected(day)}
              aria-pressed={day === selected}
              aria-current={day === today ? "date" : undefined}
              aria-label={`${formatDay(day)}, ${count} ${count === 1 ? "booking" : "bookings"}`}
              style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
              className={cn(
                "flex h-10 cursor-pointer flex-col items-center justify-center rounded-md transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                day === today && "border border-border font-semibold",
                day === selected && "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {i + 1}
              <span className={cn("h-1.5 w-1.5 rounded-full", count > 0 && "bg-emerald-500")} />
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4 border-t border-border pt-4 text-sm">
        <p className="font-medium">{formatDay(selected)}</p>
        {chosen.length === 0 ? (
          <p className="mt-1 text-muted-foreground">No appointments on this day.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {chosen.map((booking) => (
              <li key={booking._id} className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words">
                  {booking.name}
                  <span className="block text-muted-foreground">
                    {booking.package} · {booking.location}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs capitalize",
                    statusColors[booking.status]
                  )}
                >
                  {booking.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

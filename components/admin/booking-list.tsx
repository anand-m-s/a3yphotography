"use client";

import { useEffect, useRef, useState } from "react";
import { BookingEditor } from "@/components/admin/booking-editor";
import type { BookingActions } from "@/components/admin/use-bookings";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BOOKING_STATUSES,
  calendarDay,
  formatDay,
  type BookingStatus,
  type SavedBooking,
} from "@/lib/booking";
import { cn } from "@/lib/utils";

export const statusColors: Record<BookingStatus, string> = {
  pending: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  confirmed: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  completed: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  cancelled: "bg-neutral-500/15 text-neutral-700 dark:text-neutral-300",
};

const linkClass = "underline underline-offset-2 hover:text-foreground";

/** WhatsApp needs the country code, so numbers written without one only get a call link. */
const whatsAppNumber = (phone: string) =>
  /^(\+|00)/.test(phone) ? phone.replace(/\D/g, "").replace(/^00/, "") : "";

function BookingCard({
  booking,
  selected,
  actions,
  onEdit,
}: {
  booking: SavedBooking;
  selected: boolean;
  actions: BookingActions;
  onEdit: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const { name, phone, date, status } = booking;
  const passed = date < calendarDay() && (status === "pending" || status === "confirmed");
  const whatsApp = whatsAppNumber(phone);

  const cardRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!selected) return;
    cardRef.current?.focus({ preventScroll: true });
    cardRef.current?.scrollIntoView({ block: "center" });
  }, [selected]);

  const handleStatus = async (next: BookingStatus) => {
    setSaving(true);
    await actions.setStatus(booking, next);
    setSaving(false);
  };

  return (
    <li
      ref={cardRef}
      tabIndex={selected ? -1 : undefined}
      className={cn(
        "rounded-md border border-border bg-background p-4 outline-none",
        selected && "ring-2 ring-ring"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium break-words">{name}</p>
          <p className="text-sm">
            {formatDay(date)}
            {passed && <span className="text-red-600 dark:text-red-400"> (date has passed)</span>}
          </p>
        </div>
        <select
          value={status}
          disabled={saving}
          onChange={(e) => handleStatus(e.target.value as BookingStatus)}
          aria-label={`Status of the booking of ${name}`}
          className={cn(
            "h-8 shrink-0 cursor-pointer rounded-full px-3 text-xs font-medium capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
            statusColors[status]
          )}
        >
          {BOOKING_STATUSES.map((option) => (
            <option key={option} value={option} className="bg-background text-foreground">
              {option}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-sm text-muted-foreground break-words">
        {booking.package} · {booking.location}
      </p>
      {phone && (
        <p className="mt-1 text-sm text-muted-foreground">
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={linkClass}>
            {phone}
          </a>
          {whatsApp && (
            <>
              {" · "}
              <a
                href={`https://wa.me/${whatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message ${name} on WhatsApp`}
                className={linkClass}
              >
                WhatsApp
              </a>
            </>
          )}
        </p>
      )}
      {booking.details && (
        <p className="mt-2 text-sm whitespace-pre-line break-words">{booking.details}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {booking.source === "manual" ? "Added by you" : "From the website"},{" "}
          {new Date(booking.createdAt).toLocaleString("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onEdit} aria-label={`Edit the booking of ${name}`}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => actions.remove(booking)}
            aria-label={`Delete the booking of ${name}`}
          >
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}

/** Has the size of a list of booking cards. */
export function BookingListSkeleton({ count }: { count: number }) {
  return (
    <div className="grid gap-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-md border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Skeleton className="my-1 h-4 w-36" />
              <Skeleton className="mt-1.5 mb-0.5 h-4 w-28" />
            </div>
            <Skeleton className="h-8 w-28 shrink-0 rounded-full" />
          </div>
          <Skeleton className="mt-2.5 h-4 w-56" />
          <Skeleton className="mt-2 h-4 w-44" />
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <Skeleton className="my-0.5 h-3 w-48" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-13" />
              <Skeleton className="h-8 w-17" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookingList({
  bookings,
  actions,
  empty,
  selectedId,
}: {
  bookings: SavedBooking[];
  actions: BookingActions;
  empty: string;
  selectedId?: string; // scrolled to and marked
}) {
  const [editing, setEditing] = useState("");

  if (bookings.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;

  return (
    <ul className="grid gap-3">
      {bookings.map((booking) =>
        booking._id === editing ? (
          <li key={booking._id}>
            <BookingEditor
              booking={booking}
              onSave={(input) => actions.update(booking._id, input)}
              onClose={() => setEditing("")}
            />
          </li>
        ) : (
          <BookingCard
            key={booking._id}
            booking={booking}
            selected={booking._id === selectedId}
            actions={actions}
            onEdit={() => setEditing(booking._id)}
          />
        )
      )}
    </ul>
  );
}

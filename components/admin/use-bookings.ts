"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminFetch } from "@/lib/admin-fetch";
import type { Booking, BookingStatus, SavedBooking } from "@/lib/booking";

export type BookingInput = Booking & { status: BookingStatus };

/** Talks to the bookings API. Shows the message and returns null when something went wrong. */
async function request<T>(path: string, method: string, body?: unknown): Promise<T | null> {
  try {
    const res = await adminFetch(`/api/admin/bookings${path}`, {
      method,
      cache: "no-store",
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    const json = await res.json();
    if (res.ok && json.success) return json.data ?? true;
    toast.error(json.message || "Something went wrong. Please try again.");
  } catch (err) {
    console.error(err);
    toast.error("Something went wrong. Please try again.");
  }
  return null;
}

/** All bookings (null while loading) and everything the admin can do with them. */
export function useBookings() {
  const [bookings, setBookings] = useState<SavedBooking[] | null>(null);
  const [failed, setFailed] = useState(false);
  const confirm = useConfirm();

  useEffect(() => {
    request<SavedBooking[]>("", "GET").then((data) => {
      if (data) setBookings(data);
      else setFailed(true);
    });
  }, []);

  const replace = (updated: SavedBooking) =>
    setBookings((prev) => prev && prev.map((b) => (b._id === updated._id ? updated : b)));

  return {
    bookings,
    failed,

    async add(input: BookingInput) {
      const created = await request<SavedBooking>("", "POST", input);
      if (!created) return false;
      setBookings((prev) => [created, ...(prev ?? [])]);
      toast.success("Booking added");
      return true;
    },

    async update(id: string, input: BookingInput) {
      const updated = await request<SavedBooking>(`/${id}`, "PATCH", input);
      if (!updated) return false;
      replace(updated);
      toast.success("Booking updated");
      return true;
    },

    async setStatus(booking: SavedBooking, status: BookingStatus) {
      const updated = await request<SavedBooking>(`/${booking._id}`, "PATCH", { status });
      if (!updated) return;
      replace(updated);
      toast.success(`${updated.name}: ${status}`);
    },

    async remove(booking: SavedBooking) {
      const ok = await confirm({
        title: "Delete this booking?",
        description: `This permanently removes the booking of ${booking.name}. To keep a record, set it to Cancelled instead.`,
        confirmText: "Delete",
        cancelText: "Cancel",
      });
      if (!ok || !(await request(`/${booking._id}`, "DELETE"))) return;
      setBookings((prev) => prev && prev.filter((b) => b._id !== booking._id));
      toast.success("Booking deleted");
    },
  };
}

export type BookingActions = Pick<
  ReturnType<typeof useBookings>,
  "update" | "setStatus" | "remove"
>;

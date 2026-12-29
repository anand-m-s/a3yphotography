"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BookingCalendar, BookingCalendarSkeleton } from "@/components/admin/booking-calendar";
import { BookingList, BookingListSkeleton } from "@/components/admin/booking-list";
import { BookingsPage } from "@/components/admin/bookings-page";
import { NotificationSettings } from "@/components/admin/notification-settings";
import { Skeleton } from "@/components/ui/skeleton";
import { calendarDay } from "@/lib/booking";

const headingClass =
  "mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-neutral-600 dark:text-muted-foreground";

/** The same layout while loading and after, so nothing moves and the notifications load only once. */
function DashboardLayout({
  stats,
  enquiries,
  planned,
  calendar,
}: {
  stats: { label: string; value: ReactNode }[];
  enquiries: ReactNode;
  planned: ReactNode;
  calendar: ReactNode;
}) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col-reverse justify-end rounded-2xl border border-border bg-background/80 p-4 shadow-sm sm:p-6"
          >
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-serif text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      <NotificationSettings />

      <div className="grid items-start gap-8 xl:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className={headingClass}>New enquiries</h2>
            {enquiries}
          </section>
          <section>
            <h2 className={headingClass}>Planned shoots</h2>
            {planned}
          </section>
          <Link href="/author/bookings" className="inline-block text-sm underline underline-offset-2">
            See all bookings
          </Link>
        </div>

        <section className="min-w-0">
          <h2 className={headingClass}>Appointments</h2>
          {calendar}
        </section>
      </div>
    </>
  );
}

const loadingNumber = <Skeleton className="my-1 h-7 w-8" />;

const skeleton = (
  <DashboardLayout
    stats={[
      { label: "New enquiries", value: loadingNumber },
      { label: "Planned shoots", value: loadingNumber },
      { label: "Shoots this month", value: loadingNumber },
      { label: "Completed", value: loadingNumber },
    ]}
    enquiries={<BookingListSkeleton count={2} />}
    planned={<BookingListSkeleton count={1} />}
    calendar={<BookingCalendarSkeleton />}
  />
);

export default function DashboardPage() {
  return (
    <BookingsPage title="Dashboard" skeleton={skeleton}>
      {(bookings, actions) => {
        const byDate = [...bookings].sort((a, b) => a.date.localeCompare(b.date));
        const enquiries = byDate.filter((b) => b.status === "pending");
        const planned = byDate.filter((b) => b.status === "confirmed");

        const month = calendarDay().slice(0, 7);
        const thisMonth = bookings.filter(
          (b) => b.date.startsWith(month) && (b.status === "confirmed" || b.status === "completed")
        );
        const completed = bookings.filter((b) => b.status === "completed");

        return (
          <DashboardLayout
            stats={[
              { label: "New enquiries", value: enquiries.length },
              { label: "Planned shoots", value: planned.length },
              { label: "Shoots this month", value: thisMonth.length },
              { label: "Completed", value: completed.length },
            ]}
            enquiries={
              <BookingList
                bookings={enquiries}
                actions={actions}
                empty="No enquiries are waiting for an answer."
              />
            }
            planned={
              <BookingList
                bookings={planned}
                actions={actions}
                empty="No confirmed shoots yet. Set an enquiry to Confirmed to plan it."
              />
            }
            calendar={<BookingCalendar bookings={bookings} />}
          />
        );
      }}
    </BookingsPage>
  );
}

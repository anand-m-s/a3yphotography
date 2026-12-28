"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { packages } from "@/lib/packages";
import {
  DETAILS_MAX,
  LOCATION_MAX,
  NAME_MAX,
  OTHER_PACKAGE,
  calendarDay,
  getWhatsAppUrl,
  validateBooking,
  type Booking,
  type BookingErrors,
} from "@/lib/booking";
import { cn } from "@/lib/utils";

const emptyForm = { name: "", phone: "", date: "", location: "", details: "" };

const fieldClass =
  "mt-2 block w-full rounded-lg border border-input bg-white/0 dark:bg-transparent px-4 py-3 text-base md:text-sm placeholder:text-neutral-500 dark:placeholder:text-neutral-400 text-black dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-300 transition aria-[invalid=true]:border-red-500";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function BookingForm({
  selectedPackage,
  onSelectPackage,
}: {
  selectedPackage: string;
  onSelectPackage: (title: string) => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [whatsAppUrl, setWhatsAppUrl] = useState("");

  // set in the browser: the page itself is built in advance, on another day
  const [dates, setDates] = useState<{ min?: string; max?: string }>({});
  useEffect(() => setDates({ min: calendarDay(), max: calendarDay(3) }), []);

  // "Book Now" on a package card also fills in the first field
  useEffect(() => {
    setErrors((prev) => ({ ...prev, package: undefined }));
    setWhatsAppUrl("");
  }, [selectedPackage]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setWhatsAppUrl("");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const booking: Booking = { package: selectedPackage, ...form };
    const found = validateBooking(booking);
    setErrors(found);

    const fields: (keyof Booking)[] = ["package", "name", "phone", "date", "location"];
    const firstError = fields.find((field) => found[field]);
    if (firstError) {
      document.getElementById(`booking-${firstError}`)?.focus();
      return;
    }

    const url = getWhatsAppUrl(booking);
    setWhatsAppUrl(url);

    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(url); // new tab blocked: continue in this one
  };

  /** What every field has in common. */
  const props = (field: keyof Booking) => ({
    id: `booking-${field}`,
    name: field,
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `booking-${field}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-border bg-white/60 dark:bg-neutral-900/70 backdrop-blur-sm p-6 md:p-8 shadow-lg max-w-xl mx-auto transition-colors"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-serif font-semibold leading-tight text-black dark:text-white">
          Book a Session
        </h2>
        <p className="text-sm text-muted-foreground dark:text-neutral-300 mt-1">
          Fill in the details and send them to me on WhatsApp
        </p>
      </div>

      <div className="grid gap-4">
        <Field id="booking-package" label="Package" error={errors.package}>
          <select
            {...props("package")}
            value={selectedPackage}
            onChange={(e) => onSelectPackage(e.target.value)}
            required
            className={cn(fieldClass, "dark:[color-scheme:dark] dark:bg-neutral-900")}
          >
            <option value="">Choose a package</option>
            {packages.map((pkg) => (
              <option key={pkg.title} value={pkg.title}>
                {pkg.title} · {pkg.duration} · {pkg.price}
              </option>
            ))}
            <option value={OTHER_PACKAGE}>{OTHER_PACKAGE}</option>
          </select>
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field id="booking-name" label="Name" error={errors.name}>
            <input
              {...props("name")}
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              autoComplete="name"
              required
              maxLength={NAME_MAX}
              className={fieldClass}
            />
          </Field>

          <Field id="booking-phone" label="Phone" error={errors.phone}>
            <input
              {...props("phone")}
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+33 6 12 34 56 78"
              autoComplete="tel"
              required
              maxLength={25}
              className={fieldClass}
            />
          </Field>

          <Field id="booking-date" label="Date" error={errors.date}>
            <input
              {...props("date")}
              type="date"
              value={form.date}
              onChange={handleChange}
              min={dates.min}
              max={dates.max}
              required
              className={cn(fieldClass, "h-[50px] md:h-[46px] appearance-none dark:[color-scheme:dark]")}
            />
          </Field>

          <Field id="booking-location" label="Location" error={errors.location}>
            <input
              {...props("location")}
              value={form.location}
              onChange={handleChange}
              placeholder="City or venue"
              required
              maxLength={LOCATION_MAX}
              className={fieldClass}
            />
          </Field>
        </div>

        <Field id="booking-details" label="Details (optional)">
          <textarea
            {...props("details")}
            value={form.details}
            onChange={handleChange}
            placeholder="Occasion, number of people, start time, special wishes"
            maxLength={DETAILS_MAX}
            className={cn(fieldClass, "min-h-[110px] resize-none")}
          />
        </Field>

        <button
          type="submit"
          className="cursor-pointer w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-shadow shadow-md
     bg-black text-white hover:bg-neutral-900
     dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Continue on WhatsApp
        </button>

        <p role="status" className="text-sm text-center text-muted-foreground">
          {whatsAppUrl ? (
            <>
              Press send in WhatsApp to finish your request. Nothing opened?{" "}
              <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="underline text-foreground">
                Open WhatsApp
              </a>
            </>
          ) : (
            "Your details go to WhatsApp and are not saved on this website."
          )}
        </p>
      </div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { FormNotice, NoticeLink } from "@/components/legal/form-notice";
import { Field } from "@/components/ui/form-field";
import { useTurnstile } from "@/components/use-turnstile";
import { OTHER_PACKAGE, formatPrice, type Package } from "@/lib/packages";
import { BOOKING_TERMS_READY } from "@/lib/legal";
import { postJson } from "@/lib/post-json";
import {
  DETAILS_MAX,
  LOCATION_MAX,
  NAME_MAX,
  PHONE_MAX,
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

function openWhatsApp(url: string) {
  const opened = window.open(url, "_blank");
  if (opened) opened.opener = null;
  else window.location.assign(url); // new tab blocked: continue in this one
}

export function BookingForm({
  packages,
  selectedPackage,
  onSelectPackage,
}: {
  packages: Package[];
  selectedPackage: string;
  onSelectPackage: (title: string) => void;
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState({ key: "", url: "" }); // the last booking that was stored
  const { containerRef, start, getToken, reset } = useTurnstile("booking");

  const booking: Booking = { package: selectedPackage, ...form };
  const key = JSON.stringify(booking);
  const whatsAppUrl = saved.key === key ? saved.url : ""; // empty again after any change

  // set in the browser: the page itself is built in advance, on another day
  const [dates, setDates] = useState<{ min?: string; max?: string }>({});
  useEffect(() => setDates({ min: calendarDay(), max: calendarDay(3) }), []);

  // "Book Now" on a package card also fills in the first field
  useEffect(() => {
    setErrors((prev) => ({ ...prev, package: undefined }));
  }, [selectedPackage]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;

    const found = validateBooking(booking, packages.map((pkg) => pkg.title));
    setErrors(found);

    const fields: (keyof Booking)[] = ["package", "name", "phone", "date", "location", "details"];
    const firstError = fields.find((field) => found[field]);
    if (firstError) {
      document.getElementById(`booking-${firstError}`)?.focus();
      return;
    }

    if (whatsAppUrl) {
      openWhatsApp(whatsAppUrl); // this booking is already stored
      return;
    }

    setSaving(true);
    setSaveError("");
    const error = await save();
    reset();
    setSaving(false);
    if (error) {
      setSaveError(error);
      return;
    }

    // only now, so every booking that reaches WhatsApp is also in the dashboard
    const url = getWhatsAppUrl(booking, packages);
    setSaved({ key, url });
    openWhatsApp(url);
  };

  /** Stores the booking. Returns a message when that did not work. */
  const save = async () => {
    const turnstileToken = await getToken();
    if (!turnstileToken) return "The spam check could not finish. Please try again.";

    try {
      return (await postJson("/api/bookings", { ...booking, turnstileToken })).error;
    } catch (err) {
      console.error("Error saving booking:", err);
      return "Your request could not be saved. Please check your connection and try again.";
    }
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
      onFocusCapture={start}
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
                {pkg.title} · {pkg.duration} · {formatPrice(pkg)}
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
              maxLength={PHONE_MAX}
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

        <Field id="booking-details" label="Details (optional)" error={errors.details}>
          <textarea
            {...props("details")}
            value={form.details}
            onChange={handleChange}
            placeholder="Occasion, number of people, start time, special wishes"
            maxLength={DETAILS_MAX}
            className={cn(fieldClass, "min-h-[110px] resize-none")}
          />
        </Field>

        {/* spam check, only visible when Cloudflare asks for a click */}
        <div ref={containerRef} className="empty:hidden" />

        <FormNotice id="booking-privacy">
          I use these details only to answer your request and prepare your session. They are stored
          in my booking system and passed to WhatsApp when it opens. More in the{" "}
          <NoticeLink href="/privacy-policy">Privacy Policy</NoticeLink>
          {BOOKING_TERMS_READY && (
            <>
              {" "}
              and <NoticeLink href="/booking-terms">Booking Terms</NoticeLink>
            </>
          )}
          .
        </FormNotice>

        <button
          type="submit"
          disabled={saving}
          aria-describedby="booking-privacy"
          className="disabled:opacity-60 cursor-pointer w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-shadow shadow-md
     bg-black text-white hover:bg-neutral-900
     dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          {saving ? "Saving your request..." : "Continue on WhatsApp"}
        </button>

        <p role="status" className="text-sm text-center text-muted-foreground">
          {saveError && !saving ? (
            <span className="text-red-600 dark:text-red-400">
              {saveError} You can also reach me from the{" "}
              <Link href="/contact" className="underline">
                contact page
              </Link>
              .
            </span>
          ) : whatsAppUrl ? (
            <>
              Your request is saved. Press send in WhatsApp to finish. Nothing opened?{" "}
              <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="underline text-foreground">
                Open WhatsApp
              </a>
            </>
          ) : (
            " "
          )}
        </p>
      </div>
    </form>
  );
}

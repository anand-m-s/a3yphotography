"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import type { BookingInput } from "@/components/admin/use-bookings";
import { usePackages } from "@/components/admin/use-packages";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  BOOKING_STATUSES,
  DETAILS_MAX,
  LOCATION_MAX,
  NAME_MAX,
  PHONE_MAX,
  validateBooking,
  type BookingErrors,
  type SavedBooking,
} from "@/lib/booking";
import { OTHER_PACKAGE, formatPrice } from "@/lib/packages";
import { cn } from "@/lib/utils";

const selectClass =
  "mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-base md:text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring";

/** Form for a new booking, or for changing the given one. */
export function BookingEditor({
  booking,
  onSave,
  onClose,
}: {
  booking?: SavedBooking;
  onSave: (input: BookingInput) => Promise<boolean>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<BookingInput>({
    name: booking?.name ?? "",
    phone: booking?.phone ?? "",
    package: booking?.package ?? "",
    date: booking?.date ?? "",
    location: booking?.location ?? "",
    details: booking?.details ?? "",
    status: booking?.status ?? "confirmed", // added by hand: usually already agreed
  });
  const [errors, setErrors] = useState<BookingErrors>({});
  const [saving, setSaving] = useState(false);
  const formId = useId();

  const { packages } = usePackages();
  const titles = (packages ?? []).map((pkg) => pkg.title);
  // the package of this booking, in case it was renamed or deleted, or is still loading
  const current = booking?.package;
  if (current && current !== OTHER_PACKAGE && !titles.includes(current)) titles.unshift(current);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const found = validateBooking(form, titles, { manual: true });
    setErrors(found);
    const fields = ["name", "phone", "package", "date", "location", "details"] as const;
    const firstError = fields.find((field) => found[field]);
    if (firstError) {
      document.getElementById(`${formId}-${firstError}`)?.focus();
      return;
    }

    setSaving(true);
    const ok = await onSave(form);
    setSaving(false);
    if (ok) onClose();
  };

  /** What every form control has in common. */
  const props = (field: keyof BookingInput) => {
    const error = field !== "status" && errors[field];
    return {
      id: `${formId}-${field}`,
      name: field,
      value: form[field],
      onChange: handleChange,
      "aria-invalid": !!error,
      "aria-describedby": error ? `${formId}-${field}-error` : undefined,
    };
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={booking ? `Edit the booking of ${booking.name}` : "Add a booking"}
      className="rounded-2xl border border-border bg-background/80 p-6 shadow-sm"
    >
      <h2 className="mb-4 font-semibold">{booking ? "Edit booking" : "Add a booking"}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${formId}-name`} label="Name" error={errors.name}>
          <Input {...props("name")} autoFocus maxLength={NAME_MAX} className="mt-2" />
        </Field>
        <Field id={`${formId}-phone`} label="Phone (optional)" error={errors.phone}>
          <Input {...props("phone")} type="tel" maxLength={PHONE_MAX} className="mt-2" />
        </Field>
        <Field id={`${formId}-package`} label="Package" error={errors.package}>
          <select {...props("package")} className={selectClass}>
            <option value="">Choose a package</option>
            {titles.map((title) => {
              const pkg = packages?.find((p) => p.title === title);
              return (
                <option key={title} value={title}>
                  {pkg ? `${title} · ${pkg.duration} · ${formatPrice(pkg)}` : title}
                </option>
              );
            })}
            <option value={OTHER_PACKAGE}>{OTHER_PACKAGE}</option>
          </select>
        </Field>
        <Field id={`${formId}-date`} label="Date" error={errors.date}>
          <Input {...props("date")} type="date" className="mt-2 dark:[color-scheme:dark]" />
        </Field>
        <Field id={`${formId}-location`} label="Location" error={errors.location}>
          <Input {...props("location")} maxLength={LOCATION_MAX} className="mt-2" />
        </Field>
        <Field id={`${formId}-status`} label="Status">
          <select {...props("status")} className={cn(selectClass, "capitalize")}>
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field id={`${formId}-details`} label="Details (optional)" error={errors.details}>
            <Textarea {...props("details")} maxLength={DETAILS_MAX} className="mt-2 min-h-24" />
          </Field>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save booking"}
        </Button>
      </div>
    </form>
  );
}

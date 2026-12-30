"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CURRENCIES,
  DURATION_MAX,
  TITLE_MAX,
  cleanPackage,
  splitFeatures,
  validatePackage,
  type Package,
  type PackageErrors,
  type PackageInput,
} from "@/lib/packages";

const selectClass =
  "mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-base md:text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring";

/** Form for a new package, or for changing the given one. */
export function PackageEditor({
  pkg,
  onSave,
  onClose,
}: {
  pkg?: Package;
  onSave: (input: PackageInput) => Promise<boolean>;
  onClose: () => void;
}) {
  // everything as text while typing
  const [form, setForm] = useState({
    title: pkg?.title ?? "",
    duration: pkg?.duration ?? "",
    price: pkg ? String(pkg.price) : "",
    currency: pkg?.currency ?? "€",
    features: pkg?.features.join("\n") ?? "",
  });
  const [active, setActive] = useState(pkg?.active ?? true);
  const [errors, setErrors] = useState<PackageErrors>({});
  const [saving, setSaving] = useState(false);
  const formId = useId();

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

    const input = cleanPackage({
      ...form,
      price: form.price.trim() ? Number(form.price) : NaN,
      features: splitFeatures(form.features),
      active,
    });
    const found = validatePackage(input);
    setErrors(found);
    const fields = ["title", "duration", "price", "currency", "features"] as const;
    const firstError = fields.find((field) => found[field]);
    if (firstError) {
      document.getElementById(`${formId}-${firstError}`)?.focus();
      return;
    }

    setSaving(true);
    const ok = await onSave(input);
    setSaving(false);
    if (ok) onClose();
  };

  /** What every form control has in common. */
  const props = (field: keyof typeof form) => ({
    id: `${formId}-${field}`,
    name: field,
    value: form[field],
    onChange: handleChange,
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `${formId}-${field}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={pkg ? `Edit ${pkg.title}` : "Add a package"}
      className="rounded-2xl border border-border bg-background/80 p-6 shadow-sm"
    >
      <h2 className="mb-4 font-semibold">{pkg ? "Edit package" : "Add a package"}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${formId}-title`} label="Title" error={errors.title}>
          <Input
            {...props("title")}
            autoFocus
            maxLength={TITLE_MAX}
            placeholder="e.g. Mini Session"
            className="mt-2"
          />
        </Field>
        <Field id={`${formId}-duration`} label="Duration" error={errors.duration}>
          <Input
            {...props("duration")}
            maxLength={DURATION_MAX}
            placeholder="e.g. 1 Hour"
            className="mt-2"
          />
        </Field>
        <Field id={`${formId}-price`} label="Price" error={errors.price}>
          <Input
            {...props("price")}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder="e.g. 120"
            className="mt-2"
          />
        </Field>
        <Field id={`${formId}-currency`} label="Currency" error={errors.currency}>
          <select {...props("currency")} className={selectClass}>
            {Object.entries(CURRENCIES).map(([symbol, code]) => (
              <option key={symbol} value={symbol}>
                {symbol} ({code})
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field
            id={`${formId}-features`}
            label="Features (one on each line)"
            error={errors.features}
          >
            <Textarea
              {...props("features")}
              placeholder={"1 Location\n15 Edited Photos"}
              className="mt-2 min-h-32"
            />
          </Field>
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-neutral-700 sm:col-span-2 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-neutral-900 dark:accent-white"
          />
          Show on the website
        </label>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save package"}
        </Button>
      </div>
    </form>
  );
}

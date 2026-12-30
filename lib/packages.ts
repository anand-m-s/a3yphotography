import { cleanLines, cleanText } from "@/lib/clean-text";

/** The last choice in the booking forms, for sessions that fit no package. */
export const OTHER_PACKAGE = "Something else";

/** The symbols a price can have, with the currency code that search engines need. */
export const CURRENCIES = { "€": "EUR", $: "USD", "£": "GBP" } as const;
export type Currency = keyof typeof CURRENCIES;

export const TITLE_MAX = 60;
export const DURATION_MAX = 40;
export const PRICE_MAX = 100_000;
export const FEATURE_MAX = 80;
export const FEATURES_MAX = 12;

/** What the admin can fill in. */
export type PackageInput = {
  title: string; // bookings refer to a package by its title, so it is unique
  duration: string;
  price: number;
  currency: Currency;
  features: string[];
  active: boolean; // shown on the website
};

export type Package = PackageInput & { _id: string };

export type PackageErrors = Partial<Record<keyof PackageInput, string>>;

/** Reads a package from anything a request may contain; the result still needs validation. */
export const cleanPackage = (input: any): PackageInput => ({
  title: cleanText(input?.title),
  duration: cleanText(input?.duration),
  price: typeof input?.price === "number" ? Math.round(input.price * 100) / 100 : NaN,
  currency: input?.currency,
  features: Array.isArray(input?.features) ? input.features.map(cleanText).filter(Boolean) : [],
  active: input?.active !== false,
});

/** The features as typed in the dashboard, one on each line. */
export const splitFeatures = (text: string) => cleanLines(text).split("\n").filter(Boolean);

/** Checks a package, in the dashboard and again on the server. */
export function validatePackage(pkg: PackageInput): PackageErrors {
  const errors: PackageErrors = {};

  if (!pkg.title) errors.title = "Please enter a title.";
  else if (pkg.title.length > TITLE_MAX) errors.title = "This title is too long.";
  else if (pkg.title.toLowerCase() === OTHER_PACKAGE.toLowerCase()) {
    errors.title = `“${OTHER_PACKAGE}” is already a choice in the booking form.`;
  }

  if (!pkg.duration) errors.duration = "Please enter a duration.";
  else if (pkg.duration.length > DURATION_MAX) errors.duration = "This duration is too long.";

  if (!(pkg.price > 0)) errors.price = "Please enter a price above 0.";
  else if (pkg.price > PRICE_MAX) errors.price = "This price is too high.";

  if (!Object.hasOwn(CURRENCIES, pkg.currency)) errors.currency = "Please choose a currency.";

  if (pkg.features.length === 0) errors.features = "Please enter at least one feature.";
  else if (pkg.features.length > FEATURES_MAX) {
    errors.features = `Please enter at most ${FEATURES_MAX} features.`;
  } else if (pkg.features.some((feature) => feature.length > FEATURE_MAX)) {
    errors.features = `Please keep every feature under ${FEATURE_MAX} characters.`;
  }

  return errors;
}

/** "€120", "€1,200" or "€99.50" */
export const formatPrice = ({ price, currency }: Pick<Package, "price" | "currency">) =>
  currency +
  price.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  });

/** The packages with the lowest and the highest price; undefined without packages. */
export function getPriceRange<T extends Pick<Package, "price">>(packages: T[]) {
  const sorted = [...packages].sort((a, b) => a.price - b.price);
  return sorted.length ? { lowest: sorted[0], highest: sorted[sorted.length - 1] } : undefined;
}

// Shared by the form (limits) and the API (validation).
export const NAME_MAX = 60;
export const QUOTE_MIN = 10;
export const QUOTE_MAX = 500;
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

const LINK = /https?:\/\/|www\.|<\s*a\b/i;

// removes invisible control characters and tidies spacing
const clean = (value: unknown) =>
  typeof value === "string"
    ? value
        .normalize("NFC")
        .replace(/[\p{Cc}\u200B\u202A-\u202E\u2066-\u2069\uFEFF]+/gu, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

type Result =
  | { ok: true; name: string; quote: string }
  | { ok: false; message: string };

export function validateTestimonial(input: any): Result {
  const name = clean(input?.name);
  const quote = clean(input?.quote);

  if (name.length < 2) return { ok: false, message: "Please enter your name." };
  if (name.length > NAME_MAX)
    return { ok: false, message: `Please keep your name under ${NAME_MAX} characters.` };
  if (quote.length < QUOTE_MIN)
    return { ok: false, message: "Please write a little more in your review." };
  if (quote.length > QUOTE_MAX)
    return { ok: false, message: `Please keep your review under ${QUOTE_MAX} characters.` };
  if (LINK.test(name) || LINK.test(quote))
    return { ok: false, message: "Please remove links from your review." };

  return { ok: true, name, quote };
}

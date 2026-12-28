// Tidies text that visitors typed: no invisible control characters, no stray spacing.
const HIDDEN = /[\p{Cc}\u200B\u202A-\u202E\u2066-\u2069\uFEFF]+/gu;

/** One line of text. Anything that is not text becomes "". */
export const cleanText = (value: unknown) =>
  typeof value === "string"
    ? value.normalize("NFC").replace(HIDDEN, " ").replace(/\s+/g, " ").trim()
    : "";

/** Text that may have several lines. */
export const cleanLines = (value: unknown) =>
  typeof value === "string"
    ? value
        .split(/\r\n|\r|\n/)
        .map(cleanText)
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : "";

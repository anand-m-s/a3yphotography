import type { ReactNode } from "react";

/** Short privacy text right above the submit button of a form. */
export function FormNotice({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
      {children}
    </p>
  );
}

/** Opens in a new tab, so that nothing typed into the form is lost. */
export function NoticeLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="whitespace-nowrap underline underline-offset-2 text-black dark:text-white"
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

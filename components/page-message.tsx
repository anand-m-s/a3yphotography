import type { ReactNode } from "react";

/** A centred message that fills the page, for errors and missing pages. */
export function PageMessage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh pt-24 pb-16 px-6 flex flex-col items-center justify-center text-center">
      <h1 className="font-serif text-4xl md:text-6xl mb-6 text-balance">{title}</h1>
      <p className="text-lg text-muted-foreground max-w-xl mb-8">{text}</p>
      <div className="flex flex-wrap justify-center gap-4">{children}</div>
    </div>
  );
}

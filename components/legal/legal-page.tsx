import type { ReactNode } from "react";
import { LAST_UPDATED } from "@/lib/legal";

/** Heading and text column shared by the legal pages. */
export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh pt-24 pb-16">
      <div className="container mx-auto px-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 font-serif text-4xl md:text-6xl text-balance">{title}</h1>
          <p className="text-lg text-muted-foreground">{intro}</p>
          <p className="mt-4 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
          <div className="mt-12 space-y-12">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 font-serif text-2xl md:text-3xl text-balance">{title}</h2>
      <div className="space-y-4 leading-relaxed text-muted-foreground [overflow-wrap:anywhere] [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** Names with an explanation each. An item without text is not known yet, and left out. */
export function Facts({ items }: { items: { name: string; text: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {items.filter(({ text }) => text).map(({ name, text }) => (
        <div key={name} className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
          <dt className="font-medium text-foreground">{name}</dt>
          <dd className="mt-1 sm:mt-0">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

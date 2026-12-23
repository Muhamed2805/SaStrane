import type { ReactNode } from 'react';
import Link from 'next/link';
import { LEGAL_EFFECTIVE_DATE } from '../constants';

type LegalPageProps = {
  title: string;
  intro: ReactNode;
  sections: { id: string; title: string; body: ReactNode }[];
  // The other legal page, linked at the end.
  related: { href: string; label: string };
};

// The layout of the terms of use and of the privacy policy: a title, the
// date the text took effect, a list of its sections and the sections.
export function LegalPage({ title, intro, sections, related }: LegalPageProps) {
  return (
    <article className="site-container max-w-3xl py-10 sm:py-14">
      <p className="text-sm font-semibold text-primary">Pravne informacije</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Važi od {LEGAL_EFFECTIVE_DATE}
      </p>
      <div className="mt-6 space-y-4 text-base leading-7 text-foreground/90">
        {intro}
      </div>

      <nav
        aria-label="Sadržaj"
        className="mt-8 rounded-2xl border bg-muted/40 p-5"
      >
        <h2 className="text-sm font-semibold">Sadržaj</h2>
        <ol className="mt-3 grid list-decimal gap-1.5 pl-5 text-sm sm:grid-cols-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-10">
        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-24"
            aria-labelledby={`${section.id}-title`}
          >
            <h2
              id={`${section.id}-title`}
              className="text-xl font-bold tracking-tight"
            >
              {index + 1}. {section.title}
            </h2>
            <div className="mt-3 space-y-3 text-base leading-7 text-foreground/90 [&_a]:font-medium [&_a]:text-primary [&_a]:hover:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
              {section.body}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-12 border-t pt-6 text-sm text-muted-foreground">
        Pogledaj i{' '}
        <Link
          href={related.href}
          className="font-medium text-primary hover:underline"
        >
          {related.label}
        </Link>
        .
      </p>
    </article>
  );
}

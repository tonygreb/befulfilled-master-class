import type { ReactNode } from "react";
import Layout from "./Layout";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  updated?: string;
  children: ReactNode;
};

export default function LegalPage({ eyebrow, title, updated, children }: LegalPageProps) {
  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">{title}</h1>
        {updated && <p className="mt-3 text-xs text-muted">Last updated: {updated}</p>}
        <div className="mt-8 space-y-5 text-sm leading-7 text-ink/85 sm:text-base">{children}</div>
      </article>
    </Layout>
  );
}

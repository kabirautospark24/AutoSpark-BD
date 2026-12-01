import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionEyebrow } from '../home/SectionEyebrow';
import { ScrollReveal } from '../motion/ScrollReveal';

type EditorialLink = {
  label: ReactNode;
  to?: string;
  href?: string;
};

const isExternal = (link: EditorialLink) => Boolean(link.href);

function LinkContent({ label, withArrow = false }: { label: ReactNode; withArrow?: boolean }) {
  return (
    <>
      <span>{label}</span>
      {withArrow && (
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );
}

/** Shared internal/external text link used across the editorial pages. */
export function EditorialTextLink({ link }: { link: EditorialLink }) {
  const className =
    'group inline-flex items-center gap-3 self-start border-b border-border pb-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary dark:text-brand-red-light';

  if (isExternal(link)) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        <LinkContent label={link.label} withArrow />
      </a>
    );
  }

  return (
    <Link to={link.to ?? '/'} className={className}>
      <LinkContent label={link.label} withArrow />
    </Link>
  );
}

/**
 * Dark, type-led page hero. Mirrors the landing hero's hairline/red-dash
 * language so secondary pages read as part of the same showroom.
 */
export function EditorialHero({
  eyebrow,
  title,
  description,
  meta,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-black text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent"
        aria-hidden="true"
      />
      <div className="container relative py-20 sm:py-28 md:py-32">
        <div className="max-w-5xl">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="font-display text-[clamp(2.8rem,7vw,6.2rem)] font-bold leading-[0.9] tracking-[-0.055em] text-white">
            {title}
          </h1>
          {description && (
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>
      {meta && (
        <div className="absolute bottom-8 right-6 z-10 hidden text-right lg:block">
          <p className="text-[10px] uppercase tracking-[0.24em] text-white/50">{meta}</p>
        </div>
      )}
    </section>
  );
}

/** Section header following the numbered eyebrow + display heading rhythm. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: EditorialLink;
}) {
  return (
    <ScrollReveal>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <SectionEyebrow>{eyebrow}</SectionEyebrow>
          <h2 className="font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.045em] text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <EditorialTextLink link={action} />}
      </div>
    </ScrollReveal>
  );
}

/** Final signal-red call-to-action band, matching the landing page closer. */
export function EditorialCtaBand({
  eyebrow,
  title,
  description,
  primary,
  secondary,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  primary: EditorialLink;
  secondary?: EditorialLink;
}) {
  const buttonClass =
    'inline-flex h-12 items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors duration-200';

  const renderLink = (link: EditorialLink, className: string) =>
    link.href ? (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        <LinkContent label={link.label} withArrow />
      </a>
    ) : (
      <Link to={link.to ?? '/'} className={className}>
        <LinkContent label={link.label} withArrow />
      </Link>
    );

  return (
    <section className="bg-primary py-20 text-primary-foreground sm:py-28">
      <div className="container flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80 sm:text-[11px]">
            <span className="h-px w-8 bg-white/80" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="max-w-3xl font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.05em] text-white">
            {title}
          </h2>
          {description && (
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75">{description}</p>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          {renderLink(primary, `${buttonClass} bg-white text-primary hover:bg-white/90`)}
          {secondary &&
            renderLink(
              secondary,
              `${buttonClass} border border-white/40 text-white hover:bg-white/10`
            )}
        </div>
      </div>
    </section>
  );
}

/** Square primary action button used inside dark heroes and panels. */
export function EditorialPrimaryLink({
  to,
  href,
  children,
}: {
  to?: string;
  href?: string;
  children: ReactNode;
}) {
  const className =
    'group inline-flex h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90';
  const content = <LinkContent label={children} withArrow />;

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link to={to ?? '/'} className={className}>
      {content}
    </Link>
  );
}

/** Square secondary action button for dark surfaces. */
export function EditorialSecondaryLink({
  to,
  href,
  children,
}: {
  to?: string;
  href?: string;
  children: ReactNode;
}) {
  const className =
    'inline-flex h-12 items-center justify-center border border-white/25 px-6 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/60 hover:bg-white/10';

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link to={to ?? '/'} className={className}>
      {children}
    </Link>
  );
}

import type { ReactNode } from 'react';

/**
 * Editorial section marker used across the home page.
 * Keeps the hairline-and-label rhythm consistent without repeating markup.
 */
export function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary dark:text-brand-red-light sm:text-[11px]">
      <span className="h-px w-8 bg-primary" aria-hidden="true" />
      {children}
    </p>
  );
}

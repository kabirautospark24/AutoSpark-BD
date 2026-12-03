import { Link } from 'react-router-dom';
import { ArrowUpRight, Car, Home, Phone, Wrench } from 'lucide-react';
import { PageHead } from '../components/PageHead';
import { NOT_FOUND_SEO } from '../lib/seo';

const suggestions = [
  {
    to: '/inventory',
    label: 'Browse inventory',
    icon: Car,
    description: 'Quality Japanese import cars ready to drive',
  },
  {
    to: '/services',
    label: 'Book a service',
    icon: Wrench,
    description: 'Servicing, repairs and genuine parts',
  },
  {
    to: '/contact',
    label: 'Contact the showroom',
    icon: Phone,
    description: 'Station Road, Rajshahi',
  },
];

export const NotFoundPage = () => {
  return (
    <>
      <PageHead seo={NOT_FOUND_SEO} noindex />
      <div className="min-h-dvh bg-background text-foreground">
        <section className="relative overflow-hidden border-b border-border bg-black text-white">
          <div
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px]"
            aria-hidden="true"
          />
          <div className="container relative py-20 sm:py-28 md:py-32">
            <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
              <span className="h-px w-10 bg-primary" aria-hidden="true" />
              404 / Page not found
            </p>
            <h1 className="font-display text-[clamp(2.8rem,7vw,6.2rem)] font-bold leading-[0.9] tracking-[-0.055em] text-white">
              This page
              <br />
              drove off.
            </h1>
            <p className="mt-8 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              The address may be wrong, or the page has moved. Let us get you back on the road.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/"
                className="group inline-flex h-12 items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Go home
              </Link>
              <Link
                to="/inventory"
                className="inline-flex h-12 items-center justify-center border border-white/25 px-6 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/60 hover:bg-white/10"
              >
                Browse inventory
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="container">
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary dark:text-brand-red-light sm:text-[11px]">
              <span className="h-px w-8 bg-primary" aria-hidden="true" />
              Where to go
            </p>
            <div className="grid border-t border-border md:grid-cols-3">
              {suggestions.map((s, i) => (
                <Link
                  key={s.to}
                  to={s.to}
                  className="group flex min-h-[220px] flex-col justify-between border-b border-border p-8 transition-colors duration-300 hover:bg-primary/5 md:border-b-0 md:border-r md:p-10"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <ArrowUpRight
                      className="h-5 w-5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary dark:group-hover:text-brand-red-light"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <s.icon className="mb-4 h-5 w-5 text-primary" aria-hidden="true" />
                    <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                      {s.label}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default NotFoundPage;

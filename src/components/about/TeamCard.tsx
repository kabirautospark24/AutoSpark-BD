import type { FC } from 'react';
import { Facebook, Globe, Linkedin, Phone } from 'lucide-react';

type Person = {
  name: string;
  role: string;
  title?: string;
  image?: string;
  bio?: string;
  linkedin?: string;
  facebook?: string;
  phone?: string;
  website?: string;
};

const TeamCard: FC<{
  person: Person;
  index: number;
  language: string;
  showroom: { website: string; youtube: string; phone: string };
}> = ({ person, index, language, showroom }) => {
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=0a0a0a&color=f03a4a&size=480`;
  const buildUrl = (base: string, width: number) =>
    base.includes('?') ? base : `${base}?auto=compress&cs=tinysrgb&w=${width}&fm=webp`;
  const remote = person.image?.startsWith('http') ?? false;
  const src = person.image ? (remote ? buildUrl(person.image, 600) : person.image) : fallback;
  const srcSet =
    person.image && remote && !person.image.includes('?')
      ? `${buildUrl(person.image, 320)} 320w, ${buildUrl(person.image, 640)} 640w`
      : undefined;

  const linkClass =
    'inline-flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary';

  return (
    <article className="group flex h-full flex-col border border-border bg-card transition-colors duration-200 hover:border-primary/50">
      <div className="relative aspect-square overflow-hidden border-b border-border bg-muted">
        <img
          src={src}
          srcSet={srcSet}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          alt={person.name}
          className="h-full w-full object-cover object-top grayscale-[12%] transition-[filter,transform] duration-500 group-hover:scale-[1.02] group-hover:grayscale-0"
          loading="lazy"
          decoding="async"
          width={640}
          height={640}
          onError={(event) => {
            const image = event.currentTarget;
            if (image.src !== fallback) image.src = fallback;
          }}
        />
        <span className="absolute left-4 top-4 bg-background/90 px-2 py-1 text-[10px] font-semibold tracking-[0.2em] text-foreground">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary dark:text-brand-red-light">
          {person.title || person.role}
        </p>
        <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground">
          {person.name}
        </h3>
        <p className="mt-1 text-sm font-medium text-foreground">{person.role}</p>
        {person.bio && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{person.bio}</p>
        )}

        <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-5">
          <a
            href={person.linkedin || `https://${showroom.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
            aria-label={`${language === 'bn' ? 'লিংকডইন' : 'LinkedIn'} — ${person.name}`}
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={person.facebook || showroom.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
            aria-label={`${language === 'bn' ? 'ফেসবুক' : 'Facebook'} — ${person.name}`}
          >
            <Facebook className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={`tel:${person.phone || showroom.phone}`}
            className={linkClass}
            aria-label={`${language === 'bn' ? 'ফোন' : 'Phone'} — ${person.name}`}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={person.website || `https://${showroom.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
            aria-label={`${language === 'bn' ? 'ওয়েবসাইট' : 'Website'} — ${person.name}`}
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
};

export default TeamCard;

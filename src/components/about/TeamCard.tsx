import React from 'react';
import { Card } from '../../components/ui/Card';
import { Linkedin, Facebook, Phone, Globe } from 'lucide-react';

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

const TeamCard: React.FC<{
  person: Person;
  language: string;
  theme: string;
  showroom: { website: string; youtube: string; phone: string };
}> = ({ person, language: _language, theme, showroom }) => {
  return (
    <Card
      className={`p-4 sm:p-6 ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white'} overflow-hidden group hover:shadow-xl transition-all duration-300`}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 mx-auto md:mx-0 flex-shrink-0">
          {/* Normalize remote image URLs and provide a local fallback */}
          {person.image ? (
            (() => {
              const isRemote = person.image.startsWith('http');
              // Fix: don't double-append query string if URL already has params (Farhan/Abu Hasan URLs already contain ?auto=...)
              const buildUrl = (base: string, w: number) => {
                if (base.includes('?')) return base; // already has query, use as-is
                return `${base}?auto=compress&cs=tinysrgb&w=${w}&fm=webp`;
              };
              const src = isRemote ? buildUrl(person.image, 600) : person.image;
              const srcSet =
                isRemote && !person.image.includes('?')
                  ? `${buildUrl(person.image, 300)} 300w, ${buildUrl(person.image, 600)} 600w`
                  : undefined;
              const fallbackSrc = `https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=0D8ABC&color=fff&size=208`;
              return (
                <img
                  src={src}
                  alt={person.name}
                  className="w-full h-full rounded-full object-cover border-3 border-[#D6001C]/30 group-hover:border-[#D6001C] transition-colors duration-300 bg-gray-800"
                  loading="lazy"
                  width={208}
                  height={208}
                  decoding="async"
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement;
                    if (t.src !== fallbackSrc) t.src = fallbackSrc;
                  }}
                  {...(srcSet ? { srcSet, sizes: '(max-width: 640px) 160px, 208px' } : {})}
                />
              );
            })()
          ) : (
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(person.name)}&background=0D8ABC&color=fff&size=208`}
              alt={person.name}
              className="w-full h-full rounded-full object-cover border-3 border-[#D6001C]/30"
              loading="lazy"
              width={208}
              height={208}
              decoding="async"
            />
          )}
        </div>
        <div className="text-center md:text-left flex-1">
          <span className="text-[#D6001C] font-bold text-xs sm:text-sm">{person.title || ''}</span>
          <h4
            className={`text-lg sm:text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-1`}
          >
            {person.name}
          </h4>
          <p className="text-[#D6001C] font-semibold text-xs sm:text-sm mb-2">{person.role}</p>
          <p
            className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-xs sm:text-sm`}
          >
            {person.bio}
          </p>
          <div className="flex justify-center md:justify-start gap-2 mt-3">
            <a
              href={person.linkedin || `https://${showroom.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={person.facebook || showroom.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
              aria-label="Facebook"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href={`tel:${person.phone || showroom.phone}`}
              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
              aria-label="Phone"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href={person.website || `https://${showroom.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
              aria-label="Website"
            >
              <Globe className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default TeamCard;

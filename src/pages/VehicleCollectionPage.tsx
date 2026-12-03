import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ALL_VEHICLES } from '../data/allVehicles';
import { useLanguage } from '../contexts/LanguageContext';
import { formatPrice } from '../utils/format';
import type { Vehicle } from '../types';

type CollectionKind = 'brands' | 'japan' | 'brand';

const JAPANESE_BRANDS = new Set(['Toyota', 'Honda', 'Nissan', 'Mazda', 'Mitsubishi', 'Subaru', 'Suzuki', 'Daihatsu', 'Lexus', 'Infiniti']);
const BRAND_LABELS: Record<string, { en: string; bn: string }> = {
  Toyota: { en: 'Toyota', bn: '??????' }, Honda: { en: 'Honda', bn: '??????' }, Nissan: { en: 'Nissan', bn: '?????' },
};

function VehicleTile({ vehicle }: { vehicle: Vehicle }) {
  const { language } = useLanguage();
  const image = vehicle.images?.find((item) => item.is_primary) || vehicle.images?.[0];
  const price = vehicle.price > 0 ? formatPrice(vehicle.price, language) : language === 'en' ? 'Price on request' : '????? ????? ??????? ????';

  return (
    <Link to={`/vehicle/${vehicle.id}`} className="group flex flex-col overflow-hidden border border-border bg-card transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        {image ? (
          <img src={encodeURI(image.image_url)} alt={`${vehicle.brand_name} ${vehicle.model}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" loading="lazy" decoding="async" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{language === 'en' ? 'Images coming soon' : '??? ?????? ??? ??? ???'}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">{vehicle.brand_name}</p>
            <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-foreground">{vehicle.model} · {vehicle.year}</h3>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
        </div>
        <p className="text-sm text-muted-foreground">{vehicle.body_type} · {vehicle.fuel_type} · {vehicle.transmission}</p>
        <p className="mt-auto text-sm font-semibold tabular-nums text-foreground">{price}</p>
      </div>
    </Link>
  );
}

type VehicleCollectionPageProps = { collection?: CollectionKind };

export const VehicleCollectionPage = ({ collection = 'brand' }: VehicleCollectionPageProps) => {
  const { language } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const kind = collection;
  const brand = id || '';

  const vehicles = useMemo(() => {
    if (kind === 'japan') return ALL_VEHICLES.filter((vehicle) => JAPANESE_BRANDS.has(vehicle.brand_name));
    if (kind === 'brand') return ALL_VEHICLES.filter((vehicle) => vehicle.brand_name.toLowerCase() === brand.toLowerCase());
    return ALL_VEHICLES;
  }, [brand, kind]);

  const brandGroups = useMemo(() => {
    const groups = new Map<string, number>();
    ALL_VEHICLES.forEach((vehicle) => { groups.set(vehicle.brand_name, (groups.get(vehicle.brand_name) || 0) + 1); });
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const content = useMemo(() => {
    if (kind === 'japan') return { eyebrow: language === 'en' ? 'Sourcing · Japan' : '??????? · ?????', title: language === 'en' ? 'Japanese import vehicles' : '????? ?????? ????', description: language === 'en' ? 'Browse the Japanese vehicles currently listed in our catalogue. Availability and specifications are confirmed by our team before booking.' : '?????? ??????? ????????? ???? ?????? ???????? ?????? ????????? ??? ?????? ?? ????????? ? ????? ??????? ????' };
    if (kind === 'brand') { const label = BRAND_LABELS[brand]?.[language] || brand; return { eyebrow: language === 'en' ? 'Brand collection' : '????????? ??????', title: label, description: language === 'en' ? `Vehicles from ${brand} in our current catalogue.` : `?????? ??????? ????????? ${brand} ?????` }; }
    return { eyebrow: language === 'en' ? 'Explore by make' : '????????? ???????? ?????', title: language === 'en' ? 'Vehicle brands' : '?????? ?????????', description: language === 'en' ? 'Choose a make to see the models we currently list. Every vehicle links to its full details and pricing information.' : '????????? ???? ????? ??????? ???????? ?????? ??????? ?????? ????????? ? ????? ???? ???????' };
  }, [brand, kind, language]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            {content.eyebrow}
          </p>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">{content.title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70">{content.description}</p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
            {language === 'en' ? `${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'} listed` : `${vehicles.length} ?? ???? ???????????`}
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28" aria-label={content.title}>
        <div className="container">
          {kind === 'brands' ? (
            <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {brandGroups.map(([name, count]) => (
                <Link key={name} to={`/inventory?brand=${encodeURIComponent(name)}`} className="group flex items-center justify-between bg-card p-6 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">{name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{language === 'en' ? `${count} listed` : `${count} ?? ???????????`}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                </Link>
              ))}
            </div>
          ) : vehicles.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((vehicle) => <VehicleTile key={vehicle.id} vehicle={vehicle} />)}
            </div>
          ) : (
            <div className="border border-dashed border-border bg-card p-12 text-center">
              <p className="font-display text-xl font-semibold text-foreground">{language === 'en' ? 'No vehicles listed right now.' : '??? ???? ???? ??????????? ????'}</p>
              <Link to="/inventory" className="mt-6 inline-flex h-11 items-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                {language === 'en' ? 'View all inventory' : '?? ????????? ?????'} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export const BrandsPage = () => <VehicleCollectionPage collection="brands" />;
export const JapanImportPage = () => <VehicleCollectionPage collection="japan" />;
export const BrandPage = () => <VehicleCollectionPage collection="brand" />;
export default VehicleCollectionPage;

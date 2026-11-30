import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ALL_VEHICLES } from '../data/allVehicles';
import { useLanguage } from '../contexts/LanguageContext';
import { formatPrice } from '../utils/format';
import type { Vehicle } from '../types';

type CollectionKind = 'brands' | 'japan' | 'brand';

const JAPANESE_BRANDS = new Set([
  'Toyota',
  'Honda',
  'Nissan',
  'Mazda',
  'Mitsubishi',
  'Subaru',
  'Suzuki',
  'Daihatsu',
  'Lexus',
  'Infiniti',
]);

const BRAND_LABELS: Record<string, { en: string; bn: string }> = {
  Toyota: { en: 'Toyota', bn: 'টয়োটা' },
  Honda: { en: 'Honda', bn: 'হোন্ডা' },
  Nissan: { en: 'Nissan', bn: 'নিসান' },
};

function VehicleTile({ vehicle }: { vehicle: Vehicle }) {
  const { language } = useLanguage();
  const image = vehicle.images?.find((item) => item.is_primary) || vehicle.images?.[0];
  const price =
    vehicle.price > 0
      ? formatPrice(vehicle.price, language)
      : language === 'en'
        ? 'Price on request'
        : 'মূল্য জানতে যোগাযোগ করুন';

  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        {image ? (
          <img
            src={encodeURI(image.image_url)}
            alt={`${vehicle.brand_name} ${vehicle.model}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {language === 'en' ? 'Images coming soon' : 'ছবি শীঘ্রই যোগ করা হবে'}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {vehicle.brand_name}
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
              {vehicle.model} · {vehicle.year}
            </h3>
          </div>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden
          />
        </div>
        <p className="text-sm text-muted-foreground">
          {vehicle.body_type} · {vehicle.fuel_type} · {vehicle.transmission}
        </p>
        <p className="mt-auto text-base font-semibold tabular-nums text-foreground">{price}</p>
      </div>
    </Link>
  );
}

type VehicleCollectionPageProps = {
  collection?: CollectionKind;
};

export const VehicleCollectionPage = ({ collection = 'brand' }: VehicleCollectionPageProps) => {
  const { language } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const kind = collection;
  const brand = id || '';

  const vehicles = useMemo(() => {
    if (kind === 'japan')
      return ALL_VEHICLES.filter((vehicle) => JAPANESE_BRANDS.has(vehicle.brand_name));
    if (kind === 'brand')
      return ALL_VEHICLES.filter(
        (vehicle) => vehicle.brand_name.toLowerCase() === brand.toLowerCase()
      );
    return ALL_VEHICLES;
  }, [brand, kind]);

  const brandGroups = useMemo(() => {
    const groups = new Map<string, number>();
    ALL_VEHICLES.forEach((vehicle) => {
      groups.set(vehicle.brand_name, (groups.get(vehicle.brand_name) || 0) + 1);
    });
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const content = useMemo(() => {
    if (kind === 'japan') {
      return {
        eyebrow: language === 'en' ? 'Sourcing · Japan' : 'সোর্সিং · জাপান',
        title: language === 'en' ? 'Japanese import vehicles' : 'জাপান আমদানি বাহন',
        description:
          language === 'en'
            ? 'Browse the Japanese vehicles currently listed in our catalogue. Availability and specifications are confirmed by our team before booking.'
            : 'আমাদের বর্তমান ক্যাটালগে থাকা জাপানি বাহনগুলো দেখুন। বুকিংয়ের আগে আমাদের দল প্রাপ্যতা ও বিবরণ নিশ্চিত করে।',
      };
    }
    if (kind === 'brand') {
      const label = BRAND_LABELS[brand]?.[language] || brand;
      return {
        eyebrow: language === 'en' ? 'Brand collection' : 'ব্র্যান্ড সংগ্রহ',
        title: label,
        description:
          language === 'en'
            ? `Vehicles from ${brand} in our current catalogue.`
            : `আমাদের বর্তমান ক্যাটালগে ${brand} বাহন।`,
      };
    }
    return {
      eyebrow: language === 'en' ? 'Explore by make' : 'ব্র্যান্ড অনুযায়ী দেখুন',
      title: language === 'en' ? 'Vehicle brands' : 'বাহনের ব্র্যান্ড',
      description:
        language === 'en'
          ? 'Choose a make to see the models we currently list. Every vehicle links to its full details and pricing information.'
          : 'ব্র্যান্ড বেছে নিয়ে বর্তমান মডেলগুলো দেখুন। প্রতিটি বাহনের বিস্তারিত ও মূল্য তথ্য রয়েছে।',
    };
  }, [brand, kind, language]);

  return (
    <div className="bg-background pb-24 pt-28 sm:pt-32">
      <div className="container mx-auto px-4 sm:px-6">
        <header className="max-w-3xl border-b border-border pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
            {content.eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {content.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {content.description}
          </p>
          <p className="mt-6 text-sm font-medium tabular-nums text-muted-foreground">
            {language === 'en'
              ? `${vehicles.length} ${vehicles.length === 1 ? 'vehicle' : 'vehicles'} listed`
              : `${vehicles.length} টি বাহন তালিকাভুক্ত`}
          </p>
        </header>

        {kind === 'brands' ? (
          <section className="py-12" aria-label={content.title}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {brandGroups.map(([name, count]) => (
                <Link
                  key={name}
                  to={`/inventory?brand=${encodeURIComponent(name)}`}
                  className="group flex items-center justify-between rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">{name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {language === 'en' ? `${count} listed` : `${count} টি তালিকাভুক্ত`}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <section className="py-12" aria-label={content.title}>
            {vehicles.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {vehicles.map((vehicle) => (
                  <VehicleTile key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
                <p className="text-lg font-medium text-foreground">
                  {language === 'en'
                    ? 'No vehicles listed right now.'
                    : 'এখন কোনো বাহন তালিকাভুক্ত নেই।'}
                </p>
                <Link
                  to="/inventory"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {language === 'en' ? 'View all inventory' : 'সব ইনভেন্টরি দেখুন'}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export const BrandsPage = () => <VehicleCollectionPage collection="brands" />;
export const JapanImportPage = () => <VehicleCollectionPage collection="japan" />;
export const BrandPage = () => <VehicleCollectionPage collection="brand" />;

export default VehicleCollectionPage;

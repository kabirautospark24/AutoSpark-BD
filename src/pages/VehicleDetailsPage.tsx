import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card } from '../components/ui/Card';
import PageHead from '../components/PageHead';
import { ALL_VEHICLES } from '../data/allVehicles';
import { carSlides } from '../data/carSlides';
import type { Vehicle, VehicleFeature } from '../types';
import { formatPrice } from '../utils/format';

export interface SpecItem {
  label: string;
  value: string | number;
}

export const VehicleDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const fetchVehicle = useCallback(async () => {
    setLoading(true);

    // First, try to find the vehicle in local mock data
    const localVehicle = ALL_VEHICLES.find((v) => v.id === id);

    if (localVehicle) {
      setVehicle(localVehicle);
      setLoading(false);
      return;
    }

    // If not found in local dataset, try to match against the lightweight carousel slides
    // (some landing carousel items use different IDs than the inventory dataset)
    type SlideLike = {
      id: string;
      brand?: string;
      title?: string;
      model?: string;
      year?: number;
      price?: number | string;
      fuel?: string;
      transmission?: string;
      engine_capacity?: string;
      color?: string;
      bodyType?: string;
      tagline?: string;
      subtitle?: string;
      image: string;
    };
    const slideMatch = carSlides.find((s) => s.id === id) as SlideLike | undefined;
    if (slideMatch) {
      // Convert the slide representation into the Vehicle shape the details page expects
      const parsedPrice =
        typeof slideMatch.price === 'string'
          ? Number(String(slideMatch.price).replace(/[^0-9.-]+/g, ''))
          : slideMatch.price || 0;
      const constructed: Vehicle = {
        id: slideMatch.id,
        stock_number: slideMatch.id,
        brand_name: slideMatch.brand || slideMatch.title || 'Unknown',
        model: slideMatch.model || slideMatch.title || '',
        year: slideMatch.year || new Date().getFullYear(),
        price: parsedPrice,
        mileage: 0,
        fuel_type: slideMatch.fuel || 'Unknown',
        transmission: slideMatch.transmission || 'Unknown',
        engine_capacity: slideMatch.engine_capacity || undefined,
        color_exterior: slideMatch.color || undefined,
        color_interior: undefined,
        body_type: slideMatch.bodyType || undefined,
        condition: 'New',
        description_en: slideMatch.tagline || slideMatch.subtitle || '',
        description_bn: '',
        is_available: true,
        is_featured: false,
        video_url: '',
        view_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        images: [
          {
            id: `${slideMatch.id}-1`,
            vehicle_id: slideMatch.id,
            image_url: slideMatch.image,
            display_order: 1,
            is_primary: true,
            created_at: new Date().toISOString(),
          },
        ],
      };

      setVehicle(constructed);
      setLoading(false);
      return;
    }

    // Fallback to Supabase if not found locally: dynamically import to keep initial bundle small
    try {
      const { supabase } = await import('../lib/supabase');
      if (supabase && supabase.from) {
        const { data } = await supabase
          .from('vehicles')
          .select(
            `
            *,
            images:vehicle_images(*),
            features:vehicle_features(*)
          `
          )
          .eq('id', id)
          .single();

        if (data) setVehicle(data);
      }
    } catch (error) {
      console.warn('Vehicle could not be loaded:', error);
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchVehicle();
    }
  }, [id, fetchVehicle]);

  const nextImage = () => {
    if (vehicle?.images && vehicle.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % vehicle.images!.length);
    }
  };

  const prevImage = () => {
    if (vehicle?.images && vehicle.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + vehicle.images!.length) % vehicle.images!.length);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background pt-20">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-primary" />
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background pt-20">
        <div className="max-w-md px-6 text-center" role="alert">
          <h2 className="text-xl text-foreground">
            {language === 'en' ? 'Vehicle not found' : 'বাহন পাওয়া যায়নি'}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {language === 'en'
              ? "We couldn't find that vehicle. It may have been removed or the link is incorrect."
              : 'এই বাহনটি পাওয়া যায়নি। এটি সরানো হয়েছে বা লিংকটি ভুল হতে পারে।'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              to="/inventory"
              className="rounded-lg bg-primary px-5 py-2 text-primary-foreground"
            >
              {language === 'en' ? 'Browse inventory' : 'ইনভেন্টরি দেখুন'}
            </Link>
            <Link to="/" className="rounded-lg border border-border px-5 py-2 text-foreground">
              {language === 'en' ? 'Go home' : 'হোমে যান'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images = vehicle.images || [];
  const currentImage = encodeURI(
    images[currentImageIndex]?.image_url ||
      'https://images.pexels.com/photos/3802508/pexels-photo-3802508.jpeg?auto=compress&cs=tinysrgb&w=1200'
  );

  // Build structured data for Product (if we have vehicle)
  const jsonLd = vehicle
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `${vehicle.brand_name} ${vehicle.model}`,
        description:
          language === 'en'
            ? vehicle.description_en
            : vehicle.description_bn || vehicle.description_en,
        sku: vehicle.stock_number || vehicle.id,
        brand: { '@type': 'Brand', name: vehicle.brand_name },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BDT',
          price: vehicle.price > 0 ? String(vehicle.price) : undefined,
          availability: vehicle.is_available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          url:
            typeof window !== 'undefined'
              ? window.location.href
              : `https://www.autosparkbd.com/vehicle/${vehicle.id}`,
        },
        image: (vehicle.images || []).map((img) => img.image_url),
      }
    : null;

  return (
    <div className="min-h-screen bg-background pt-20">
      {vehicle && (
        <PageHead
          path={`/vehicle/${vehicle.id}`}
          seo={{
            title: `${vehicle.brand_name} ${vehicle.model}`,
            description:
              language === 'en'
                ? vehicle.description_en
                : vehicle.description_bn || vehicle.description_en,
            h1: `${vehicle.brand_name} ${vehicle.model}`,
            image: encodeURI(currentImage),
          }}
          jsonLd={jsonLd}
        />
      )}
      <div className="container mx-auto px-4 py-8 pb-32 lg:pb-8">
        <Link
          to="/inventory"
          className="inline-flex items-center text-primary hover:text-primary mb-6"
        >
          <ChevronLeft className="h-5 w-5 mr-1" />
          {language === 'en' ? 'Back to Inventory' : 'ইনভেন্টরিতে ফিরে যান'}
        </Link>

        <div className="grid max-w-7xl mx-auto">
          {/* Vehicle Hero & Gallery */}
          <div className="mb-8 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
            <div className="relative">
              <div aria-live="polite" className="sr-only">
                Image {currentImageIndex + 1} of {Math.max(images.length, 1)}
              </div>

              <img
                src={currentImage}
                alt={`${vehicle.brand_name} ${vehicle.model}`}
                className="h-[520px] w-full object-cover transition-opacity duration-300 focus:opacity-90 sm:h-[600px]"
                decoding="async"
                width={600}
                height={384}
              />

              {/* Navigation arrows */}
              {images.length > 1 && (
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={prevImage}
                    className="prev-arrow bg-black/50 text-white p-3 rounded-full transition-colors"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className="next-arrow bg-black/50 text-white p-3 rounded-full transition-colors"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      aria-label={`Image ${idx + 1}`}
                      className={`flex-1 rounded-lg overflow-hidden ${
                        currentImageIndex === idx
                          ? 'opacity-100 shadow-lg'
                          : 'opacity-60 transition-opacity'
                      }`}
                    >
                      <img
                        src={encodeURI(img.image_url)}
                        alt={`${vehicle.brand_name} ${vehicle.model} thumb ${idx + 1}`}
                        className="w-full h-24 object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Premium Vehicle Metadata */}
          <div className="mb-8 rounded-2xl border border-border bg-card/70 p-6">
            <div className="flex items-start gap-4">
              {/* Brand Badge */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="font-semibold text-primary">
                  {vehicle.brand_name?.charAt(0) || ''}
                </span>
              </div>

              {/* Vehicle Info */}
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm text-muted-foreground">
                  {vehicle.brand_name} {vehicle.model}
                </p>
                <h1 className="mb-1 text-2xl font-bold text-foreground">{vehicle.year}</h1>
                <p className="text-base text-muted-foreground">
                  {language === 'en' ? 'Premium Japanese vehicle' : 'প্রিমিয়াম জাপানি বাহন'}
                </p>
              </div>
            </div>

            {/* Key Stats Row */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {language === 'en' ? 'Mileage' : 'মাইলেজ'}
                </p>
                <p className="text-xl font-bold tabular-nums text-foreground">
                  {vehicle.mileage.toLocaleString()} km
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {language === 'en' ? 'Fuel' : 'জালানি'}
                </p>
                <p className="text-xl font-bold text-foreground">{vehicle.fuel_type}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {language === 'en' ? 'Transmission' : 'ট্রান্সমিশন'}
                </p>
                <p className="text-xl font-bold text-foreground">{vehicle.transmission}</p>
              </div>
            </div>

            {/* Price */}
            <div className="text-5xl font-bold text-primary mb-6">
              {vehicle.price && vehicle.price > 0
                ? formatPrice(vehicle.price, language)
                : language === 'en'
                  ? 'Price on request'
                  : 'মূল্য জানতে যোগাযোগ করুন'}
            </div>

            {/* Action CTA Group */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              <Link
                to={`/inventory?open=${encodeURIComponent(vehicle.id)}`}
                className="col-span-2 sm:col-span-1 rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90"
              >
                {t('vehicle.reserve')}
              </Link>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={`tel:+8801760401605`}
                  className="flex-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-white py-2.5 px-4 transition-colors text-sm"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Call' : 'ফোন করুন'}
                </a>
                <a
                  href={`https://wa.me/8801760401605?text=${encodeURIComponent(`I'm interested in ${vehicle.brand_name} ${vehicle.model}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 rounded-lg bg-green-500 hover:bg-green-600 text-white py-2.5 px-4 transition-colors text-sm flex items-center justify-center"
                >
                  <ChevronRight className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'WhatsApp' : 'WhatsApp'}
                </a>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <Card className="mb-6 p-6">
            <h2 className="mb-4 text-2xl font-bold text-foreground">
              {language === 'en' ? 'Description' : 'বিবরণ'}
            </h2>
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
              {language === 'en'
                ? vehicle.description_en
                : vehicle.description_bn || vehicle.description_en}
            </p>
          </Card>

          {/* Features Section */}
          {vehicle.features && vehicle.features.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-4 text-2xl font-bold text-foreground">{t('vehicle.features')}</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {vehicle.features.map((feature: VehicleFeature) => (
                  <div key={feature.id} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                    <span className="text-muted-foreground">
                      {language === 'en' ? feature.feature_en : feature.feature_bn}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Specifications Section */}
          <Card className="p-6">
            <h2 className="mb-4 text-xl font-bold text-foreground">
              {t('vehicle.specifications')}
            </h2>
            <dl className="space-y-3">
              {[
                { label: t('vehicle.year'), value: vehicle.year },
                { label: t('filter.brand'), value: vehicle.brand_name },
                { label: t('filter.model'), value: vehicle.model },
                { label: t('vehicle.condition'), value: vehicle.condition },
                { label: t('vehicle.fuel'), value: vehicle.fuel_type },
                { label: t('vehicle.transmission'), value: vehicle.transmission },
                { label: language === 'en' ? 'Engine' : 'ইঞ্জিন', value: vehicle.engine_capacity },
                { label: language === 'en' ? 'Body Type' : 'বডি টাইপ', value: vehicle.body_type },
                {
                  label: language === 'en' ? 'Exterior Color' : 'বাহ্যিক রঙ',
                  value: vehicle.color_exterior,
                },
                {
                  label: language === 'en' ? 'Interior Color' : 'অভ্যন্তরীণ রঙ',
                  value: vehicle.color_interior,
                },
              ].map(
                (spec) =>
                  spec.value && (
                    <div
                      key={spec.label}
                      className="flex justify-between border-b border-border py-2"
                    >
                      <dt className="text-muted-foreground">{spec.label}</dt>
                      <dd className="font-semibold text-foreground">
                        {typeof spec.value === 'number'
                          ? spec.value.toLocaleString()
                          : String(spec.value)}
                      </dd>
                    </div>
                  )
              )}
            </dl>
          </Card>
        </div>

        {/* Sticky mobile buy bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[max(env(safe-area-inset-bottom,0px),0.75rem)] backdrop-blur-md lg:hidden">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {language === 'en' ? 'Price' : 'মূল্য'}
              </p>
              <p className="text-lg font-bold text-primary truncate">
                {vehicle.price && vehicle.price > 0 ? formatPrice(vehicle.price, language) : '-'}
              </p>
            </div>
            <Link
              to={`/reserve/${vehicle.id}`}
              className="flex-1 min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity"
            >
              {t('vehicle.reserve')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

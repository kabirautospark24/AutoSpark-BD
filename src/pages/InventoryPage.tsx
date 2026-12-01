import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Car,
  ChevronDown,
  CircleDot,
  Clock,
  Filter,
  Grid,
  Leaf,
  List,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { ImageCarousel } from '../components/ImageCarousel';
import { useSeedVehicleImages } from '../hooks/useSeedVehicleImages';
import { ALL_VEHICLES } from '../data/allVehicles';
import type { Vehicle, VehicleImage } from '../types';
import { formatPrice } from '../utils/format';
import { appwritePaymentApi } from '../services/appwritePaymentApi';
import { EditorialHero } from '../components/editorial/Primitives';

interface InventoryRouterState {
  openId?: string;
  open?: string;
  displayImage?: string;
}

type ImageRow = VehicleImage & { url?: string };

interface BookingFormData {
  customer_name: string;
  mobile: string;
  address: string;
  thana: string;
  district: string;
}

interface FilterState {
  search: string;
  brand: string;
  minPrice: number;
  maxPrice: number;
  year: string;
  fuelType: string;
  transmission: string;
  bodyType: string;
  color: string;
  quickFilters: string[];
}

interface QuickFilter {
  id: string;
  label: string;
  labelBn: string;
  icon: React.ReactNode;
  filter: (vehicle: Vehicle) => boolean;
}

interface BodyTypeOption {
  id: string;
  label: string;
  labelBn: string;
  icon: React.ReactNode;
}

const PRADO_IMAGES = [
  {
    url: 'https://images.pexels.com/photos/36318402/pexels-photo-36318402.png',
    order: 1,
    isPrimary: true,
  },
  {
    url: 'https://images.pexels.com/photos/36318403/pexels-photo-36318403.png',
    order: 2,
    isPrimary: false,
  },
  {
    url: 'https://images.pexels.com/photos/36318404/pexels-photo-36318404.png',
    order: 3,
    isPrimary: false,
  },
  {
    url: 'https://images.pexels.com/photos/36318405/pexels-photo-36318405.png',
    order: 4,
    isPrimary: false,
  },
];

const CHR_IMAGES = [
  {
    url: 'https://images.pexels.com/photos/36324034/pexels-photo-36324034.png',
    order: 1,
    isPrimary: true,
  },
  {
    url: 'https://images.pexels.com/photos/36324033/pexels-photo-36324033.png',
    order: 2,
    isPrimary: false,
  },
  {
    url: 'https://images.pexels.com/photos/36324031/pexels-photo-36324031.png',
    order: 3,
    isPrimary: false,
  },
  {
    url: 'https://images.pexels.com/photos/36324032/pexels-photo-36324032.png',
    order: 4,
    isPrimary: false,
  },
];

const QUICK_FILTERS: QuickFilter[] = [
  {
    id: 'featured',
    label: 'Featured',
    labelBn: 'ফিচার্ড',
    icon: <Star className="h-3.5 w-3.5" />,
    filter: (v) => v.is_featured,
  },
  {
    id: 'new',
    label: 'New Arrivals',
    labelBn: 'নতুন আগমন',
    icon: <Sparkles className="h-3.5 w-3.5" />,
    filter: (v) => v.condition === 'New',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    labelBn: 'হাইব্রিড',
    icon: <Leaf className="h-3.5 w-3.5" />,
    filter: (v) => v.fuel_type?.toLowerCase().includes('hybrid'),
  },
  {
    id: 'lowMileage',
    label: 'Low Mileage',
    labelBn: 'কম মাইলেজ',
    icon: <Zap className="h-3.5 w-3.5" />,
    filter: (v) => v.mileage < 10000,
  },
  {
    id: 'recent',
    label: 'Recently Added',
    labelBn: 'সম্প্রতি যোগ',
    icon: <Clock className="h-3.5 w-3.5" />,
    filter: (v) => {
      const addedDate = new Date(v.created_at);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return addedDate > thirtyDaysAgo;
    },
  },
];

const BODY_TYPES: BodyTypeOption[] = [
  { id: 'SUV', label: 'SUV', labelBn: 'এসইউভি', icon: <Truck className="h-5 w-5" /> },
  { id: 'Sedan', label: 'Sedan', labelBn: 'সেডান', icon: <Car className="h-5 w-5" /> },
  { id: 'Crossover', label: 'Crossover', labelBn: 'ক্রসওভার', icon: <Car className="h-5 w-5" /> },
  { id: 'MPV', label: 'MPV', labelBn: 'এমপিভি', icon: <Truck className="h-5 w-5" /> },
  { id: 'Hatchback', label: 'Hatchback', labelBn: 'হ্যাচব্যাক', icon: <Car className="h-5 w-5" /> },
];

const COLOR_OPTIONS = [
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'black', label: 'Black', hex: '#1A1A1A' },
  { id: 'silver', label: 'Silver', hex: '#C0C0C0' },
  { id: 'gray', label: 'Gray', hex: '#808080' },
  { id: 'red', label: 'Red', hex: '#DC143C' },
  { id: 'blue', label: 'Blue', hex: '#1E90FF' },
  { id: 'green', label: 'Green', hex: '#228B22' },
  { id: 'brown', label: 'Brown', hex: '#8B4513' },
];

const PRICE_RANGE = { min: 0, max: 15000000 };
const BOOKING_AMOUNT = 50000;

// ─── Editorial filter primitives ────────────────────────────────

const SearchField = ({
  value,
  onChange,
  language,
}: {
  value: string;
  onChange: (value: string) => void;
  language: string;
}) => (
  <div className="relative mt-10 w-full max-w-2xl border border-white/25 bg-white/5 transition-colors focus-within:border-white/60">
    <Search
      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50"
      aria-hidden="true"
    />
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={
        language === 'en'
          ? 'Search by brand, model, or stock number...'
          : 'ব্র্যান্ড, মডেল বা স্টক নম্বর দিয়ে খুঁজুন...'
      }
      aria-label={language === 'en' ? 'Search vehicles' : 'গাড়ি অনুসন্ধান'}
      className="h-14 w-full bg-transparent pl-12 pr-12 text-base text-white outline-none placeholder:text-white/40"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label={language === 'en' ? 'Clear search' : 'সার্চ মুছুন'}
        className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-white/60 transition-colors hover:text-white"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    )}
  </div>
);

const QuickFilterChips = ({
  activeFilters,
  onToggle,
  language,
  vehicleCounts,
}: {
  activeFilters: string[];
  onToggle: (filterId: string) => void;
  language: string;
  vehicleCounts: Record<string, number>;
}) => (
  <div className="mt-5 flex flex-wrap gap-2">
    {QUICK_FILTERS.map((filter) => {
      const isActive = activeFilters.includes(filter.id);
      const count = vehicleCounts[filter.id] || 0;
      return (
        <button
          key={filter.id}
          type="button"
          onClick={() => onToggle(filter.id)}
          aria-pressed={isActive}
          className={`inline-flex h-9 items-center gap-2 border px-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 ${
            isActive
              ? 'border-primary bg-primary text-white'
              : 'border-white/20 text-white/70 hover:border-white/60 hover:text-white'
          }`}
        >
          {filter.icon}
          <span>{language === 'en' ? filter.label : filter.labelBn}</span>
          <span className={`text-[10px] ${isActive ? 'text-white/70' : 'text-white/40'}`}>
            {count}
          </span>
        </button>
      );
    })}
  </div>
);

const PriceRangeSlider = ({
  min,
  max,
  value,
  onChange,
  language,
}: {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  language: string;
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.min(Number(event.target.value), localValue[1] - 100000);
    setLocalValue([next, localValue[1]]);
  };

  const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = Math.max(Number(event.target.value), localValue[0] + 100000);
    setLocalValue([localValue[0], next]);
  };

  const commit = () => onChange(localValue);

  const short = (price: number) => {
    if (price >= 1000000) return `${(price / 1000000).toFixed(1)}M`;
    if (price >= 1000) return `${(price / 1000).toFixed(0)}K`;
    return price.toString();
  };

  const leftPercent = ((localValue[0] - min) / (max - min)) * 100;
  const rightPercent = ((localValue[1] - min) / (max - min)) * 100;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span>৳{short(localValue[0])}</span>
        <span>৳{short(localValue[1])}</span>
      </div>
      <div className="relative h-1 bg-border">
        <div
          className="absolute h-full bg-primary"
          style={{ left: `${leftPercent}%`, right: `${100 - rightPercent}%` }}
          aria-hidden="true"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={100000}
          value={localValue[0]}
          onChange={handleMinChange}
          onMouseUp={commit}
          onTouchEnd={commit}
          aria-label={language === 'en' ? 'Minimum price' : 'সর্বনিম্ন মূল্য'}
          className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={100000}
          value={localValue[1]}
          onChange={handleMaxChange}
          onMouseUp={commit}
          onTouchEnd={commit}
          aria-label={language === 'en' ? 'Maximum price' : 'সর্বোচ্চ মূল্য'}
          className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        />
        <span
          className="pointer-events-none absolute top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 border border-primary bg-background"
          style={{ left: `${leftPercent}%` }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 border border-primary bg-background"
          style={{ left: `${rightPercent}%` }}
          aria-hidden="true"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {[3000000, 5000000, 7000000, 10000000].map((price) => (
          <button
            key={price}
            type="button"
            onClick={() => onChange([min, price])}
            className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
              localValue[1] === price
                ? 'border-primary bg-primary text-white'
                : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
            }`}
          >
            {language === 'en' ? 'Under' : 'নিচে'} ৳{short(price)}
          </button>
        ))}
      </div>
    </div>
  );
};

const BodyTypeSelector = ({
  selected,
  onChange,
  language,
  counts,
}: {
  selected: string;
  onChange: (bodyType: string) => void;
  language: string;
  counts: Record<string, number>;
}) => (
  <div className="grid grid-cols-2 gap-2">
    {BODY_TYPES.map((bodyType) => {
      const isSelected = selected === bodyType.id;
      return (
        <button
          key={bodyType.id}
          type="button"
          onClick={() => onChange(isSelected ? '' : bodyType.id)}
          aria-pressed={isSelected}
          className={`flex flex-col items-start gap-3 border p-3 text-left transition-colors ${
            isSelected
              ? 'border-primary bg-primary/5 text-foreground'
              : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
          }`}
        >
          {bodyType.icon}
          <span className="text-xs font-semibold uppercase tracking-[0.12em]">
            {language === 'en' ? bodyType.label : bodyType.labelBn}
          </span>
          <span className="text-[10px] tracking-[0.16em] text-muted-foreground">
            {String(counts[bodyType.id] || 0).padStart(2, '0')}
          </span>
        </button>
      );
    })}
  </div>
);

const ColorPickerFilter = ({
  selected,
  onChange,
  language,
}: {
  selected: string;
  onChange: (color: string) => void;
  language: string;
}) => (
  <div className="flex flex-wrap gap-2">
    {COLOR_OPTIONS.map((color) => {
      const isSelected = selected.toLowerCase() === color.id;
      return (
        <button
          key={color.id}
          type="button"
          onClick={() => onChange(isSelected ? '' : color.id)}
          aria-label={color.label}
          aria-pressed={isSelected}
          title={color.label}
          className={`flex h-10 w-10 items-center justify-center border p-1 transition-colors ${
            isSelected
              ? 'border-primary ring-1 ring-primary'
              : 'border-border hover:border-muted-foreground'
          }`}
        >
          <span
            className="h-full w-full border border-black/10"
            style={{ backgroundColor: color.hex }}
          />
        </button>
      );
    })}
    {selected && (
      <button
        type="button"
        onClick={() => onChange('')}
        className="ml-auto self-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
      >
        {language === 'en' ? 'Clear' : 'মুছুন'}
      </button>
    )}
  </div>
);

const CollapsibleSection = ({
  title,
  isOpen,
  onToggle,
  badge,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  badge?: number;
  children: React.ReactNode;
}) => (
  <div className="border-b border-border last:border-b-0">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="flex w-full items-center justify-between py-5 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:text-primary"
    >
      <span className="flex items-center gap-2">
        {title}
        {badge !== undefined && badge > 0 && (
          <span className="text-[10px] text-primary dark:text-brand-red-light">
            {String(badge).padStart(2, '0')}
          </span>
        )}
      </span>
      <ChevronDown
        className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="pb-6">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const ActiveFilterPills = ({
  filters,
  onRemove,
  onClearAll,
  language,
}: {
  filters: FilterState;
  onRemove: (key: keyof FilterState, value?: string) => void;
  onClearAll: () => void;
  language: string;
}) => {
  const active: { key: keyof FilterState; label: string; value?: string }[] = [];
  if (filters.brand) active.push({ key: 'brand', label: filters.brand });
  if (filters.year) active.push({ key: 'year', label: filters.year });
  if (filters.fuelType) active.push({ key: 'fuelType', label: filters.fuelType });
  if (filters.transmission) active.push({ key: 'transmission', label: filters.transmission });
  if (filters.bodyType) active.push({ key: 'bodyType', label: filters.bodyType });
  if (filters.color) active.push({ key: 'color', label: filters.color });
  if (filters.minPrice > 0 || filters.maxPrice < PRICE_RANGE.max) {
    active.push({
      key: 'minPrice',
      label: `৳${(filters.minPrice / 1000000).toFixed(1)}M - ৳${(filters.maxPrice / 1000000).toFixed(1)}M`,
    });
  }
  filters.quickFilters.forEach((id) => {
    const filter = QUICK_FILTERS.find((item) => item.id === id);
    if (filter) {
      active.push({
        key: 'quickFilters',
        label: language === 'en' ? filter.label : filter.labelBn,
        value: id,
      });
    }
  });

  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border py-5">
      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {language === 'en' ? 'Active filters' : 'সক্রিয় ফিল্টার'}
      </span>
      {active.map((filter, index) => (
        <button
          key={`${filter.key}-${filter.value || index}`}
          type="button"
          onClick={() => onRemove(filter.key, filter.value)}
          className="inline-flex items-center gap-2 border border-border px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {filter.label}
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" />
        {language === 'en' ? 'Clear all' : 'সব মুছুন'}
      </button>
    </div>
  );
};

// ─── Main page ──────────────────────────────────────────────────

export const InventoryPage = () => {
  const { t, language } = useLanguage();
  const label = (en: string, bn: string) => (language === 'en' ? en : bn);
  const tx = ({ en, bn }: { en: string; bn: string }) => label(en, bn);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    customer_name: '',
    mobile: '',
    address: '',
    thana: '',
    district: '',
  });
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [vehicles] = useState<Vehicle[]>(ALL_VEHICLES);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>(ALL_VEHICLES);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    brand: true,
    price: true,
    bodyType: false,
    color: false,
    specs: false,
  });

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    brand: '',
    minPrice: PRICE_RANGE.min,
    maxPrice: PRICE_RANGE.max,
    year: '',
    fuelType: '',
    transmission: '',
    bodyType: '',
    color: '',
    quickFilters: [],
  });

  useSeedVehicleImages('Prado', 'Toyota', PRADO_IMAGES);
  useSeedVehicleImages('C-HR', 'Toyota', CHR_IMAGES);

  const vehicleRefs = useRef<Record<string, HTMLElement | null>>({});
  const [openVehicleId, setOpenVehicleId] = useState<string | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);

  const openBookingModal = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setBookingError(null);
    setShowBookingModal(true);
  };

  const closeBookingModal = () => {
    setShowBookingModal(false);
    setIsSubmittingBooking(false);
    setBookingError(null);
    setBookingForm({ customer_name: '', mobile: '', address: '', thana: '', district: '' });
    setSelectedVehicle(null);
  };

  const updateBookingField = (field: keyof BookingFormData, value: string) => {
    setBookingForm((prev) => ({ ...prev, [field]: value }));
  };

  const confirmAndInitiateBooking = async () => {
    if (!selectedVehicle || isSubmittingBooking) return;
    const requiredFields: Array<keyof BookingFormData> = [
      'customer_name',
      'mobile',
      'address',
      'thana',
      'district',
    ];
    const missing = requiredFields.find((field) => !bookingForm[field]?.trim());
    if (missing) {
      setBookingError(
        label(
          'Please complete all booking fields before continuing.',
          'চালিয়ে যেতে অনুগ্রহ করে সব বুকিং ঘর পূরণ করুন।'
        )
      );
      return;
    }

    try {
      setIsSubmittingBooking(true);
      setBookingError(null);
      const cartItems = [
        {
          id: selectedVehicle.id,
          name: selectedVehicle.model,
          price: BOOKING_AMOUNT,
          quantity: 1,
        },
      ];
      const { redirectUrl } = await appwritePaymentApi.initiatePayment({
        customer_name: bookingForm.customer_name.trim(),
        mobile: bookingForm.mobile.trim(),
        address: bookingForm.address.trim(),
        thana: bookingForm.thana.trim(),
        district: bookingForm.district.trim(),
        total_amount: BOOKING_AMOUNT,
        cart_items: JSON.stringify(cartItems),
        cart: cartItems,
      });
      window.location.href = redirectUrl;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not start payment. Please try again.';
      setBookingError(message);
      setIsSubmittingBooking(false);
    }
  };

  const closeVehicleDrawer = () => {
    setShowDrawer(false);
    setOpenVehicleId(null);
    const params = new URLSearchParams(searchParams);
    params.delete('open');
    params.delete('model');
    params.delete('color');
    const search = params.toString();
    navigate(search ? `/inventory?${search}` : '/inventory', { replace: true });
  };

  useEffect(() => {
    if (!(showDrawer && openVehicleId)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeVehicleDrawer();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDrawer, openVehicleId]);

  // Deep links: ?open=<id> wins over personalizer params (model / color / brand).
  useEffect(() => {
    const openIdParam = searchParams.get('open');
    const modelParam = searchParams.get('model');
    const colorParam = searchParams.get('color');
    const brandParam = searchParams.get('brand');
    if (!openIdParam && !modelParam && !colorParam && !brandParam) return;

    const modelMatches = (id: string, value: string | null) =>
      !value ||
      vehicles
        .find((v) => v.id === id)
        ?.model.toLowerCase()
        .includes(value.toLowerCase()) === true;
    const colorMatches = (id: string, value: string | null) =>
      !value ||
      (vehicles.find((v) => v.id === id)?.color_exterior || '')
        .toLowerCase()
        .includes(value.toLowerCase());

    const canonicalBrand = brandParam
      ? vehicles.find((v) => v.brand_name.toLowerCase() === brandParam.toLowerCase())?.brand_name
      : undefined;
    const hasModelMatch = modelParam
      ? vehicles.some((v) => v.model.toLowerCase().includes(modelParam.toLowerCase()))
      : true;
    const hasColorMatch = colorParam
      ? vehicles.some((v) =>
          (v.color_exterior || '').toLowerCase().includes(colorParam.toLowerCase())
        )
      : true;

    setFilters((prev) => ({
      ...prev,
      search: hasModelMatch ? modelParam || '' : prev.search,
      color: hasColorMatch ? colorParam || '' : prev.color,
      brand: canonicalBrand || (brandParam ? '' : prev.brand),
    }));

    let targetId: string | undefined;
    if (openIdParam && vehicles.some((v) => v.id === openIdParam)) {
      targetId = openIdParam;
    } else if (!openIdParam && (modelParam || colorParam)) {
      targetId = vehicles.find(
        (v) =>
          modelMatches(v.id as string, modelParam) &&
          colorMatches(v.id as string, colorParam) &&
          (!canonicalBrand || v.brand_name === canonicalBrand)
      )?.id;
    }

    if (!targetId) return;
    setOpenVehicleId(targetId);
    setShowDrawer(true);

    requestAnimationFrame(() => {
      const element = vehicleRefs.current[targetId as string];
      if (element && typeof element.scrollIntoView === 'function') {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = element.querySelector('a,button,input,select,textarea');
        if (focusable && (focusable as HTMLElement).focus) (focusable as HTMLElement).focus();
      }
    });
  }, [searchParams, vehicles]);

  // Router-state openId (from landing personalizer) opens without a URL change.
  useEffect(() => {
    const state = (location.state || {}) as InventoryRouterState;
    const openId = state?.openId || state?.open || null;
    if (!openId || searchParams.get('open')) return;

    const tryOpen = () => {
      const found = vehicles.find((v) => v.id === openId);
      if (!found) return;
      setOpenVehicleId(openId);
      setShowDrawer(true);

      requestAnimationFrame(() => {
        const element = vehicleRefs.current[openId];
        if (element && typeof element.scrollIntoView === 'function') {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const focusable = element.querySelector('a,button,input,select,textarea');
          if (focusable && (focusable as HTMLElement).focus) (focusable as HTMLElement).focus();
        }
      });
    };

    if (vehicles.length === 0) {
      const timer = window.setTimeout(tryOpen, 250);
      return () => window.clearTimeout(timer);
    }

    tryOpen();
  }, [location, searchParams, vehicles]);

  const routerState = (location.state || {}) as InventoryRouterState;

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    QUICK_FILTERS.forEach((quickFilter) => {
      counts[quickFilter.id] = vehicles.filter(quickFilter.filter).length;
    });
    BODY_TYPES.forEach((bodyType) => {
      counts[bodyType.id] = vehicles.filter((v) => v.body_type?.includes(bodyType.id)).length;
    });
    return counts;
  }, [vehicles]);

  useEffect(() => {
    let filtered = [...vehicles];

    if (filters.search) {
      const query = filters.search.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.brand_name.toLowerCase().includes(query) ||
          v.model.toLowerCase().includes(query) ||
          v.stock_number.toLowerCase().includes(query)
      );
    }
    if (filters.brand) {
      const brand = filters.brand.toLowerCase();
      filtered = filtered.filter((v) => v.brand_name.toLowerCase() === brand);
    }
    if (filters.minPrice > 0 || filters.maxPrice < PRICE_RANGE.max) {
      filtered = filtered.filter((v) => v.price >= filters.minPrice && v.price <= filters.maxPrice);
    }
    if (filters.year) {
      filtered = filtered.filter((v) => v.year === parseInt(filters.year, 10));
    }
    if (filters.fuelType) {
      filtered = filtered.filter((v) => v.fuel_type === filters.fuelType);
    }
    if (filters.transmission) {
      filtered = filtered.filter((v) => v.transmission === filters.transmission);
    }
    if (filters.bodyType) {
      filtered = filtered.filter((v) => v.body_type?.includes(filters.bodyType));
    }
    if (filters.color) {
      filtered = filtered.filter((v) =>
        v.color_exterior?.toLowerCase().includes(filters.color.toLowerCase())
      );
    }
    if (filters.quickFilters.length > 0) {
      filtered = filtered.filter((v) =>
        filters.quickFilters.some((id) => {
          const quickFilter = QUICK_FILTERS.find((item) => item.id === id);
          return quickFilter ? quickFilter.filter(v) : false;
        })
      );
    }

    setFilteredVehicles(filtered);
  }, [filters, vehicles]);

  const brands = useMemo(() => [...new Set(vehicles.map((v) => v.brand_name))].sort(), [vehicles]);
  const years = useMemo(
    () => [...new Set(vehicles.map((v) => v.year))].sort((a, b) => b - a),
    [vehicles]
  );
  const fuelTypes = useMemo(() => [...new Set(vehicles.map((v) => v.fuel_type))], [vehicles]);
  const transmissions = useMemo(
    () => [...new Set(vehicles.map((v) => v.transmission))],
    [vehicles]
  );

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleQuickFilter = (filterId: string) => {
    setFilters((prev) => ({
      ...prev,
      quickFilters: prev.quickFilters.includes(filterId)
        ? prev.quickFilters.filter((id) => id !== filterId)
        : [...prev.quickFilters, filterId],
    }));
  };

  const removeFilter = (key: keyof FilterState, value?: string) => {
    setFilters((prev) => {
      if (key === 'quickFilters' && value) {
        return { ...prev, quickFilters: prev.quickFilters.filter((id) => id !== value) };
      }
      if (key === 'minPrice') {
        return { ...prev, minPrice: PRICE_RANGE.min, maxPrice: PRICE_RANGE.max };
      }
      return { ...prev, [key]: '' };
    });
  };

  const resetFilters = () => {
    const params = new URLSearchParams(searchParams);
    ['brand', 'model', 'color', 'open'].forEach((key) => params.delete(key));
    const search = params.toString();
    navigate(search ? `/inventory?${search}` : '/inventory', { replace: true });
    setFilters({
      search: '',
      brand: '',
      minPrice: PRICE_RANGE.min,
      maxPrice: PRICE_RANGE.max,
      year: '',
      fuelType: '',
      transmission: '',
      bodyType: '',
      color: '',
      quickFilters: [],
    });
  };

  const EMICalculator = ({
    principal,
    language: emiLanguage,
  }: {
    principal: number;
    language: 'en' | 'bn';
  }) => {
    const [rate, setRate] = useState(9.5);
    const [tenure, setTenure] = useState(60);
    const monthlyRate = rate / 100 / 12;
    const n = tenure;
    let emi = 0;
    if (principal > 0 && monthlyRate > 0 && n > 0) {
      const factor = Math.pow(1 + monthlyRate, n);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {emiLanguage === 'en' ? 'Rate (%)' : 'হার (%)'}
            </span>
            <input
              type="number"
              value={rate}
              onChange={(event) => setRate(Number(event.target.value))}
              className="mt-2 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {emiLanguage === 'en' ? 'Tenure (months)' : 'মেয়াদ (মাস)'}
            </span>
            <input
              type="number"
              value={tenure}
              onChange={(event) => setTenure(Number(event.target.value))}
              className="mt-2 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
            />
          </label>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">
            {emiLanguage === 'en' ? 'Estimated EMI' : 'আনুমানিক ইএমআই'}
          </span>
          <strong className="font-display text-xl text-foreground">
            {emi > 0 ? formatPrice(Math.round(emi), emiLanguage) : '-'}
          </strong>
        </div>
      </div>
    );
  };

  const inputClass =
    'h-10 w-full border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary';
  const disabledInputClass =
    'h-10 w-full border border-border bg-muted px-3 text-sm text-muted-foreground';

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <AnimatePresence>
        {showBookingModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-black/70"
              onClick={closeBookingModal}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={label('Pre-order booking form', 'অর্ডার বুকিং ফর্ম')}
              onKeyDown={(event) => {
                if (event.key === 'Escape') closeBookingModal();
              }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[61] m-auto flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] flex-col overflow-hidden border border-border bg-card sm:max-h-[92vh] sm:w-[640px]"
            >
              <div className="flex items-center justify-between border-b border-border px-6 py-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary dark:text-brand-red-light">
                    {label('Reservation', 'সংরক্ষণ')}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                    {label('Pre-order / Booking', 'প্রি-অর্ডার / বুকিং')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeBookingModal}
                  disabled={isSubmittingBooking}
                  aria-label={label('Close booking form', 'বুকিং ফর্ম বন্ধ করুন')}
                  className="flex h-11 w-11 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-6 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Full Name', 'পুরো নাম')}
                  </span>
                  <input
                    id="booking-name"
                    value={bookingForm.customer_name}
                    onChange={(event) => updateBookingField('customer_name', event.target.value)}
                    className={`mt-2 ${inputClass}`}
                    placeholder={label('Your full name', 'আপনার পুরো নাম')}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Mobile', 'মোবাইল')}
                  </span>
                  <input
                    id="booking-mobile"
                    inputMode="tel"
                    value={bookingForm.mobile}
                    onChange={(event) => updateBookingField('mobile', event.target.value)}
                    className={`mt-2 ${inputClass}`}
                    placeholder="01XXXXXXXXX"
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('District', 'জেলা')}
                  </span>
                  <input
                    value={bookingForm.district}
                    onChange={(event) => updateBookingField('district', event.target.value)}
                    className={`mt-2 ${inputClass}`}
                    placeholder={label('Dhaka', 'ঢাকা')}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Car Model', 'গাড়ির মডেল')}
                  </span>
                  <input
                    value={selectedVehicle?.model || ''}
                    disabled
                    className={`mt-2 ${disabledInputClass}`}
                  />
                  {selectedVehicle == null && (
                    <span role="alert" className="mt-2 block text-xs text-destructive">
                      {label(
                        'No vehicle selected. Please close and try again.',
                        'কোনো গাড়ি নির্বাচন করা হয়নি। বন্ধ করে আবার চেষ্টা করুন।'
                      )}
                    </span>
                  )}
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Package', 'প্যাকেজ')}
                  </span>
                  <input
                    value={selectedVehicle?.package || label('Standard', 'স্ট্যান্ডার্ড')}
                    disabled
                    className={`mt-2 ${disabledInputClass}`}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Full Car Price', 'গাড়ির সম্পূর্ণ মূল্য')}
                  </span>
                  <input
                    value={
                      selectedVehicle?.price ? formatPrice(selectedVehicle.price, language) : ''
                    }
                    disabled
                    className={`mt-2 ${disabledInputClass}`}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Booking Money', 'বুকিং টাকা')}
                  </span>
                  <input
                    value={formatPrice(BOOKING_AMOUNT, language)}
                    disabled
                    className={`mt-2 ${disabledInputClass}`}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Due Money', 'বাকি টাকা')}
                  </span>
                  <input
                    value={
                      selectedVehicle?.price
                        ? formatPrice(selectedVehicle.price - BOOKING_AMOUNT, language)
                        : ''
                    }
                    disabled
                    className={`mt-2 ${disabledInputClass}`}
                  />
                </label>
                <label>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Thana', 'থানা')}
                  </span>
                  <input
                    value={bookingForm.thana}
                    onChange={(event) => updateBookingField('thana', event.target.value)}
                    className={`mt-2 ${inputClass}`}
                    placeholder={label('Mirpur', 'মিরপুর')}
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {label('Address', 'ঠিকানা')}
                  </span>
                  <textarea
                    rows={2}
                    value={bookingForm.address}
                    onChange={(event) => updateBookingField('address', event.target.value)}
                    className={`mt-2 ${inputClass} h-auto py-2`}
                    placeholder={label('House, road, area', 'বাড়ি, রাস্তা, এলাকা')}
                  />
                </label>
                {bookingError && (
                  <div
                    role="alert"
                    className="sm:col-span-2 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {bookingError}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={closeBookingModal}
                  disabled={isSubmittingBooking}
                  className="h-11 border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary disabled:opacity-50"
                >
                  {label('Cancel', 'বাতিল')}
                </button>
                <button
                  type="button"
                  onClick={() => void confirmAndInitiateBooking()}
                  disabled={isSubmittingBooking}
                  className="inline-flex h-11 items-center justify-center bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
                >
                  {isSubmittingBooking
                    ? label('Redirecting...', 'পুনঃনির্দেশ করা হচ্ছে...')
                    : label('Confirm & Pay Booking Money', 'নিশ্চিত করুন ও বুকিং টাকা পরিশোধ করুন')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <EditorialHero
        eyebrow={tx({ en: '01 / Collection', bn: '০১ / সংগ্রহ' })}
        title={language === 'en' ? 'Current inventory.' : 'বর্তমান ইনভেন্টরি।'}
        description={tx({
          en: 'Japanese vehicles with images, specifications and clear pricing. Filter the collection, or tell us what you need.',
          bn: 'ছবি, স্পেসিফিকেশন ও স্পষ্ট মূল্যসহ জাপানি গাড়ি। সংগ্রহ ফিল্টার করুন অথবা আপনার প্রয়োজন আমাদের জানান।',
        })}
        meta={tx({ en: 'In stock · Rajshahi', bn: 'স্টকে · রাজশাহী' })}
      >
        <SearchField
          value={filters.search}
          onChange={(value) => setFilters((prev) => ({ ...prev, search: value }))}
          language={language}
        />
        <QuickFilterChips
          activeFilters={filters.quickFilters}
          onToggle={toggleQuickFilter}
          language={language}
          vehicleCounts={filterCounts}
        />
      </EditorialHero>

      <div className="container py-12 sm:py-16">
        <ActiveFilterPills
          filters={filters}
          onRemove={removeFilter}
          onClearAll={resetFilters}
          language={language}
        />

        <div className="grid gap-10 pt-10 lg:grid-cols-[260px_1fr]">
          <aside>
            <button
              type="button"
              onClick={() => setShowMobileFilters((visible) => !visible)}
              className="mb-5 flex w-full items-center justify-between border border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground lg:hidden"
            >
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" aria-hidden="true" />
                {tx({ en: 'Filters', bn: 'ফিল্টার' })}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`${showMobileFilters ? 'block' : 'hidden'} border border-border bg-card p-6 lg:sticky lg:top-24 lg:block`}
            >
              <div className="mb-4 flex items-center justify-between border-b border-border pb-5">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {tx({ en: 'Filters', bn: 'ফিল্টার' })}
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx({ en: 'Reset', bn: 'রিসেট' })}
                </button>
              </div>

              <CollapsibleSection
                title={t('filter.brand')}
                isOpen={openSections.brand}
                onToggle={() => toggleSection('brand')}
              >
                <select
                  value={filters.brand}
                  onChange={(event) => setFilters({ ...filters, brand: event.target.value })}
                  className="h-11 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">{tx({ en: 'All Brands', bn: 'সব ব্র্যান্ড' })}</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </CollapsibleSection>

              <CollapsibleSection
                title={t('filter.price')}
                isOpen={openSections.price}
                onToggle={() => toggleSection('price')}
              >
                <PriceRangeSlider
                  min={PRICE_RANGE.min}
                  max={PRICE_RANGE.max}
                  value={[filters.minPrice, filters.maxPrice]}
                  onChange={([minPrice, maxPrice]) =>
                    setFilters({ ...filters, minPrice, maxPrice })
                  }
                  language={language}
                />
              </CollapsibleSection>

              <CollapsibleSection
                title={tx({ en: 'Body Type', bn: 'বডি টাইপ' })}
                isOpen={openSections.bodyType}
                onToggle={() => toggleSection('bodyType')}
              >
                <BodyTypeSelector
                  selected={filters.bodyType}
                  onChange={(bodyType) => setFilters({ ...filters, bodyType })}
                  language={language}
                  counts={filterCounts}
                />
              </CollapsibleSection>

              <CollapsibleSection
                title={tx({ en: 'Exterior Color', bn: 'বাহ্যিক রং' })}
                isOpen={openSections.color}
                onToggle={() => toggleSection('color')}
              >
                <ColorPickerFilter
                  selected={filters.color}
                  onChange={(color) => setFilters({ ...filters, color })}
                  language={language}
                />
              </CollapsibleSection>

              <CollapsibleSection
                title={tx({ en: 'Specifications', bn: 'স্পেসিফিকেশন' })}
                isOpen={openSections.specs}
                onToggle={() => toggleSection('specs')}
              >
                <div className="space-y-4">
                  {[
                    {
                      label: t('filter.year'),
                      value: filters.year,
                      options: years.map((year) => ({ value: String(year), label: String(year) })),
                      all: tx({ en: 'All Years', bn: 'সব বছর' }),
                      key: 'year' as const,
                    },
                    {
                      label: t('filter.fuel'),
                      value: filters.fuelType,
                      options: fuelTypes.map((type) => ({ value: type, label: type })),
                      all: tx({ en: 'All Types', bn: 'সব ধরন' }),
                      key: 'fuelType' as const,
                    },
                    {
                      label: t('filter.transmission'),
                      value: filters.transmission,
                      options: transmissions.map((type) => ({ value: type, label: type })),
                      all: tx({ en: 'All Types', bn: 'সব ধরন' }),
                      key: 'transmission' as const,
                    },
                  ].map((field) => (
                    <label key={field.key} className="block">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {field.label}
                      </span>
                      <select
                        value={field.value}
                        onChange={(event) =>
                          setFilters({ ...filters, [field.key]: event.target.value })
                        }
                        className="mt-2 h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                      >
                        <option value="">{field.all}</option>
                        {field.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </CollapsibleSection>
            </div>
          </aside>

          <div>
            <div className="mb-6 flex items-center justify-between border-b border-border pb-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {language === 'en'
                  ? `Showing ${filteredVehicles.length} results`
                  : `${filteredVehicles.length} টি ফলাফল দেখানো হচ্ছে`}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label={tx({ en: 'Grid view', bn: 'গ্রিড ভিউ' })}
                  aria-pressed={viewMode === 'grid'}
                  className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                    viewMode === 'grid'
                      ? 'border-primary bg-primary text-white'
                      : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
                  }`}
                >
                  <Grid className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label={tx({ en: 'List view', bn: 'লিস্ট ভিউ' })}
                  aria-pressed={viewMode === 'list'}
                  className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                    viewMode === 'list'
                      ? 'border-primary bg-primary text-white'
                      : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="border border-border bg-card px-6 py-24 text-center">
                <Search className="mx-auto h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
                <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-foreground">
                  {tx({ en: 'No vehicles found', bn: 'কোনো গাড়ি পাওয়া যায়নি' })}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tx({ en: 'Try adjusting your filters', bn: 'ফিল্টার পরিবর্তন করে দেখুন' })}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-8 inline-flex h-11 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {tx({ en: 'Clear Filters', bn: 'ফিল্টার মুছুন' })}
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2' : 'flex flex-col gap-6'
                }
              >
                {filteredVehicles.map((vehicle) => {
                  const carouselImages =
                    vehicle.images && vehicle.images.length > 0
                      ? vehicle.images.map((rawImage) => {
                          const image = rawImage as ImageRow;
                          return {
                            url:
                              image.image_url ||
                              image.url ||
                              'https://images.pexels.com/photos/3802508/pexels-photo-3802508.jpeg?auto=compress&cs=tinysrgb&w=800',
                            alt: `${vehicle.brand_name} ${vehicle.model}`,
                          };
                        })
                      : [
                          {
                            url: 'https://images.pexels.com/photos/3802508/pexels-photo-3802508.jpeg?auto=compress&cs=tinysrgb&w=800',
                            alt: `${vehicle.brand_name} ${vehicle.model}`,
                          },
                        ];

                  return (
                    <article
                      key={vehicle.id}
                      ref={(element) => {
                        vehicleRefs.current[vehicle.id] = element;
                      }}
                      className={`group border border-border bg-card transition-colors duration-200 hover:border-primary/50 ${
                        viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''
                      }`}
                    >
                      <div
                        className={
                          viewMode === 'list'
                            ? 'sm:w-2/5 sm:shrink-0 sm:border-r sm:border-border'
                            : ''
                        }
                      >
                        <Link
                          to={`/vehicle/${vehicle.id}`}
                          className="relative block border-b border-border"
                          aria-label={`${vehicle.brand_name} ${vehicle.model}`}
                        >
                          <ImageCarousel
                            images={carouselImages}
                            autoPlay={false}
                            showIndicators
                            showArrows={carouselImages.length > 1}
                            height={
                              viewMode === 'list'
                                ? 'h-52 sm:h-auto sm:aspect-[4/3]'
                                : 'aspect-[4/3]'
                            }
                          />
                          <div className="absolute left-0 top-0 flex gap-px">
                            {vehicle.is_featured && (
                              <span className="bg-primary px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                                {tx({ en: 'Featured', bn: 'ফিচার্ড' })}
                              </span>
                            )}
                            {vehicle.condition === 'New' && (
                              <span className="bg-foreground px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-background">
                                {tx({ en: 'New', bn: 'নতুন' })}
                              </span>
                            )}
                          </div>
                        </Link>
                      </div>

                      <div className={`p-6 ${viewMode === 'list' ? 'sm:w-3/5' : ''}`}>
                        <Link to={`/vehicle/${vehicle.id}`} className="block">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            {t('vehicle.stock')}: {vehicle.stock_number}
                          </p>
                          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary dark:group-hover:text-brand-red-light">
                            {vehicle.brand_name} {vehicle.model}{' '}
                            <span className="text-base font-normal text-muted-foreground">
                              ({vehicle.year}/{vehicle.year + 1})
                            </span>
                          </h3>
                        </Link>

                        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-y border-border py-5">
                          <div>
                            <p className="font-display text-2xl font-semibold tracking-tight text-primary dark:text-brand-red-light">
                              {vehicle.price && vehicle.price > 0
                                ? formatPrice(vehicle.price, language)
                                : tx({ en: 'Price on request', bn: 'মূল্য অনুরোধে' })}
                            </p>
                            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                              {tx({
                                en: 'Only pre-order price is shown',
                                bn: 'শুধুমাত্র প্রি-অর্ডার মূল্য দেখানো হচ্ছে',
                              })}
                            </p>
                          </div>
                          <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                            {vehicle.mileage.toLocaleString()} km
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-y-3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                          <span className="flex items-center gap-2">
                            <Leaf className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            {vehicle.fuel_type}
                          </span>
                          <span>{vehicle.transmission}</span>
                          {vehicle.engine_capacity && <span>{vehicle.engine_capacity}</span>}
                          {vehicle.color_exterior && (
                            <span className="flex items-center gap-2">
                              <CircleDot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                              {vehicle.color_exterior}
                            </span>
                          )}
                        </div>

                        <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => openBookingModal(vehicle)}
                            className="inline-flex h-11 flex-1 items-center justify-center bg-primary px-4 text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary/90"
                          >
                            {label('Reserve Now (৳50,000)', 'এখনই সংরক্ষণ করুন (৳৫০,০০০)')}
                          </button>
                          <Link
                            to={`/vehicle/${vehicle.id}`}
                            className="inline-flex h-11 flex-1 items-center justify-center border border-border px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary hover:text-primary"
                          >
                            {t('vehicle.view_details')}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showDrawer && openVehicleId && (
          <motion.div
            key="vehicle-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60"
            aria-hidden="true"
            onClick={closeVehicleDrawer}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDrawer &&
          openVehicleId &&
          (() => {
            const vehicle = vehicles.find((item) => item.id === openVehicleId);
            if (!vehicle) return null;

            const drawerImage =
              routerState?.displayImage && routerState.openId === vehicle.id
                ? routerState.displayImage
                : vehicle.images && vehicle.images.length > 0
                  ? (vehicle.images[0] as ImageRow).image_url ||
                    (vehicle.images[0] as ImageRow).url ||
                    ''
                  : '';

            return (
              <motion.aside
                key={`drawer-${openVehicleId}`}
                initial={{ opacity: 0, x: 280 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 280 }}
                transition={{ duration: 0.25 }}
                role="dialog"
                aria-modal="true"
                aria-label={`${vehicle.brand_name} ${vehicle.model} ${label('details', 'বিবরণ')}`}
                className="fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-card text-foreground sm:w-[440px]"
              >
                <div className="flex items-start justify-between gap-4 border-b border-border p-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary dark:text-brand-red-light">
                      {vehicle.stock_number}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">
                      {vehicle.brand_name} {vehicle.model}{' '}
                      <span className="text-base font-normal text-muted-foreground">
                        ({vehicle.year}/{vehicle.year + 1})
                      </span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={closeVehicleDrawer}
                    aria-label={label('Close vehicle details', 'বাহনের বিবরণ বন্ধ করুন')}
                    className="flex h-11 w-11 shrink-0 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 space-y-6 overflow-y-auto p-6">
                  <div className="aspect-[4/3] w-full overflow-hidden border border-border bg-muted">
                    {drawerImage ? (
                      <img
                        src={encodeURI(drawerImage)}
                        alt={`${vehicle.brand_name} ${vehicle.model}`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        {label('No image', 'কোনো ছবি নেই')}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="font-display text-3xl font-semibold tracking-tight text-primary dark:text-brand-red-light">
                      {vehicle.price && vehicle.price > 0
                        ? formatPrice(vehicle.price, language)
                        : label('Price on request', 'মূল্য অনুরোধে')}
                    </p>
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {label(
                        'Only pre-order price is shown',
                        'শুধুমাত্র প্রি-অর্ডার মূল্য দেখানো হচ্ছে'
                      )}
                    </p>
                  </div>

                  <dl className="divide-y divide-border border-y border-border text-sm">
                    {[
                      {
                        label: label('Model', 'মডেল'),
                        value: `${vehicle.year}/${vehicle.year + 1} · ${vehicle.mileage.toLocaleString()} km`,
                      },
                      {
                        label: label('Fuel & transmission', 'জ্বালানি ও ট্রান্সমিশন'),
                        value: `${vehicle.fuel_type} · ${vehicle.transmission}`,
                      },
                      ...(vehicle.color_exterior
                        ? [{ label: label('Color', 'রঙ'), value: vehicle.color_exterior }]
                        : []),
                      {
                        label: label('Engine', 'ইঞ্জিন'),
                        value: vehicle.engine_capacity || '-',
                      },
                      {
                        label: label('Condition', 'অবস্থা'),
                        value: vehicle.condition,
                      },
                      {
                        label: label('Body type', 'বডি টাইপ'),
                        value: vehicle.body_type || '-',
                      },
                      {
                        label: label('Interior', 'ইন্টেরিয়র'),
                        value: vehicle.color_interior || '-',
                      },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between gap-6 py-3">
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd className="text-right text-foreground">{row.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => openBookingModal(vehicle)}
                      className="inline-flex h-11 items-center justify-center bg-primary px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      {label('Reserve', 'সংরক্ষণ')}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="inline-flex h-11 items-center justify-center border border-border px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary"
                    >
                      <Phone className="mr-2 h-3.5 w-3.5" aria-hidden="true" />
                      {label('Contact', 'যোগাযোগ')}
                    </button>
                    <a
                      href={`https://wa.me/8801760401605?text=${encodeURIComponent(
                        label(
                          `I'm interested in ${vehicle.brand_name} ${vehicle.model} (Stock #: ${vehicle.stock_number})`,
                          `আমি ${vehicle.brand_name} ${vehicle.model} (স্টক #: ${vehicle.stock_number}) নিয়ে আগ্রহী`
                        )
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center justify-center border border-border px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary"
                    >
                      <MessageCircle className="mr-2 h-3.5 w-3.5" aria-hidden="true" />
                      {label('WhatsApp', 'হোয়াটসঅ্যাপ')}
                    </a>
                  </div>

                  <div className="border-t border-border pt-6">
                    <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">
                      {label('Calculate EMI', 'ইএমআই হিসাব করুন')}
                    </h4>
                    <div className="mt-5">
                      <EMICalculator principal={vehicle.price || 0} language={language} />
                    </div>
                  </div>

                  {(vehicle.description_en || vehicle.description_bn) && (
                    <div className="border-t border-border pt-6">
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">
                        {label('Description', 'বর্ণনা')}
                      </h4>
                      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                        {language === 'bn'
                          ? vehicle.description_bn || vehicle.description_en
                          : vehicle.description_en || vehicle.description_bn}
                      </p>
                    </div>
                  )}
                </div>
              </motion.aside>
            );
          })()}
      </AnimatePresence>
    </div>
  );
};

export default InventoryPage;

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Calendar,
  Car,
  Check,
  Filter,
  Heart,
  MapPin,
  Phone,
  Search,
  Share2,
  Shield,
  Star,
  ThumbsUp,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Testimonial } from '../types';
import { ScrollReveal } from '../components/motion';
import {
  EditorialCtaBand,
  EditorialHero,
  EditorialPrimaryLink,
  EditorialSecondaryLink,
  SectionHeading,
} from '../components/editorial/Primitives';

// ─── Extended Testimonial type for comprehensive display ───
interface CustomerTestimonial extends Testimonial {
  location?: string;
  purchase_date?: string;
  vehicle_model?: string;
  vehicle_year?: number;
  vehicle_image?: string;
  gallery?: string[];
  customer_occupation?: string;
  helpful_count?: number;
  tags?: string[];
}

const MOCK_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: '1',
    customer_name: 'Md. Rafiqul Islam',
    customer_name_bn: 'মোঃ রফিকুল ইসলাম',
    rating: 5,
    review_en:
      'I purchased a Toyota Land Cruiser Prado from Auto Spark. The team explained the vehicle details and guided me through the documentation.',
    review_bn:
      'আমি অটো স্পার্ক থেকে একটি টয়োটা ল্যান্ড ক্রুজার প্রাডো কিনেছি। দলটি গাড়ির বিবরণ ব্যাখ্যা করেছে এবং ডকুমেন্টেশনে সাহায্য করেছে।',
    vehicle_purchased: 'Toyota Land Cruiser Prado',
    vehicle_model: 'Land Cruiser Prado TX',
    vehicle_year: 2021,
    vehicle_image: '/car-delivery/1.webp',
    is_featured: true,
    is_approved: true,
    created_at: '2025-11-15',
    location: 'Rajshahi City',
    purchase_date: '2025-10-20',
    customer_occupation: 'Business Owner',
    helpful_count: 47,
    tags: ['Premium SUV', 'Great Service', 'Transparent'],
  },
  {
    id: '2',
    customer_name: 'Dr. Fatema Begum',
    customer_name_bn: 'ডাঃ ফাতেমা বেগম',
    rating: 5,
    review_en:
      'I visited the showroom to buy a Toyota Yaris Cross. The team explained each step and gave me time to decide.',
    review_bn:
      'আমি একটি টয়োটা ইয়ারিস ক্রস কিনতে শোরুমে গিয়েছিলাম। দলটি প্রতিটি ধাপ ব্যাখ্যা করেছে এবং সিদ্ধান্ত নেওয়ার সময় দিয়েছে।',
    vehicle_purchased: 'Toyota Yaris Cross',
    vehicle_model: 'Yaris Cross Hybrid',
    vehicle_year: 2023,
    vehicle_image: '/car-delivery/2.webp',
    is_featured: true,
    is_approved: true,
    created_at: '2025-12-03',
    location: 'Rajshahi Sadar',
    purchase_date: '2025-11-10',
    customer_occupation: 'Doctor',
    helpful_count: 38,
    tags: ['Fuel Efficient', 'Comfortable', 'Family Friendly'],
  },
  {
    id: '3',
    customer_name: 'Kamal Hossain Chowdhury',
    customer_name_bn: 'কামাল হোসেন চৌধুরী',
    rating: 5,
    review_en:
      'I returned to Auto Spark for another vehicle and chose a Toyota Harrier. The team explained the available options clearly.',
    review_bn:
      'আমি আবার অটো স্পার্ক থেকে গাড়ি কিনলাম, এবার একটি টয়োটা হ্যারিয়ার বেছে নিলাম। দলটি উপলব্ধ বিকল্পগুলো স্পষ্টভাবে ব্যাখ্যা করেছে।',
    vehicle_purchased: 'Toyota Harrier',
    vehicle_model: 'Harrier Z Leather',
    vehicle_year: 2022,
    vehicle_image: '/car-delivery/3.webp',
    is_featured: true,
    is_approved: true,
    created_at: '2025-09-22',
    location: 'Natore',
    purchase_date: '2025-08-15',
    customer_occupation: 'Real Estate Developer',
    helpful_count: 62,
    tags: ['Repeat Customer', 'Premium SUV', 'Excellent Value'],
  },
  {
    id: '4',
    customer_name: 'Shahidul Alam',
    customer_name_bn: 'শহীদুল আলম',
    rating: 4,
    review_en:
      'I bought a Toyota Crown from Auto Spark. The car was in good condition and the team handled the registration paperwork.',
    review_bn:
      'আমি অটো স্পার্ক থেকে একটি টয়োটা ক্রাউন কিনেছি। গাড়িটি ভালো অবস্থায় ছিল এবং দলটি রেজিস্ট্রেশনের কাগজপত্র সামলেছে।',
    vehicle_purchased: 'Toyota Crown',
    vehicle_model: 'Crown RS Advance',
    vehicle_year: 2022,
    vehicle_image: '/car-delivery/4.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-08-10',
    location: 'Chapainawabganj',
    purchase_date: '2025-07-01',
    customer_occupation: 'Government Officer',
    helpful_count: 31,
    tags: ['Luxury Sedan', 'Good Value', 'Comfortable'],
  },
  {
    id: '5',
    customer_name: 'Nazmul Hasan',
    customer_name_bn: 'নাজমুল হাসান',
    rating: 5,
    review_en:
      'I traded in my old car and purchased a Toyota Noah. The team explained the trade-in offer and helped arrange the first service.',
    review_bn:
      'আমি আমার পুরানো গাড়ি ট্রেড-ইন করে একটি টয়োটা নোহা কিনেছি। দলটি ট্রেড-ইন অফার ব্যাখ্যা করেছে এবং প্রথম সার্ভিসের ব্যবস্থা করেছে।',
    vehicle_purchased: 'Toyota Noah',
    vehicle_model: 'Noah S-Z Hybrid',
    vehicle_year: 2023,
    vehicle_image: '/car-delivery/5.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-10-05',
    location: 'Bogura',
    purchase_date: '2025-09-20',
    customer_occupation: 'School Teacher',
    helpful_count: 29,
    tags: ['Family Car', 'Trade-In', 'Fuel Efficient'],
  },
  {
    id: '6',
    customer_name: 'Anisur Rahman',
    customer_name_bn: 'আনিসুর রহমান',
    rating: 5,
    review_en:
      'I arranged a video inspection from Bogura and purchased a Toyota Premio. The team handled the paperwork and delivery.',
    review_bn:
      'আমি বগুড়া থেকে ভিডিও কলে গাড়ি দেখে একটি টয়োটা প্রিমিও কিনেছি। দলটি কাগজপত্র ও ডেলিভারি সামলেছে।',
    vehicle_purchased: 'Toyota Premio',
    vehicle_model: 'Premio F EX Package',
    vehicle_year: 2020,
    vehicle_image: '/car-delivery/6.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-07-18',
    location: 'Bogura',
    purchase_date: '2025-06-25',
    customer_occupation: 'Businessman',
    helpful_count: 44,
    tags: ['Home Delivery', 'Long Distance', 'Great Communication'],
  },
  {
    id: '7',
    customer_name: 'Tanvir Ahmed',
    customer_name_bn: 'তানভীর আহমেদ',
    rating: 5,
    review_en:
      'I was looking for a Toyota C-HR and Auto Spark helped me find the specification I wanted.',
    review_bn:
      'আমি একটি টয়োটা সি-এইচআর খুঁজছিলাম এবং অটো স্পার্ক আমার চাওয়া স্পেসিফিকেশন খুঁজে দিয়েছে।',
    vehicle_purchased: 'Toyota C-HR',
    vehicle_model: 'C-HR G-T Hybrid',
    vehicle_year: 2023,
    vehicle_image: '/car-delivery/7.webp',
    is_featured: true,
    is_approved: true,
    created_at: '2026-01-08',
    location: 'Rajshahi University Area',
    purchase_date: '2025-12-20',
    customer_occupation: 'University Professor',
    helpful_count: 33,
    tags: ['Hybrid', 'Specific Request', 'Better Than Dhaka'],
  },
  {
    id: '8',
    customer_name: 'Masuda Khatun',
    customer_name_bn: 'মাসুদা খাতুন',
    rating: 5,
    review_en:
      'My husband and I visited Auto Spark to buy our first family car. We chose a Toyota Allion and the team explained the available options clearly.',
    review_bn:
      'আমি এবং আমার স্বামী আমাদের প্রথম পারিবারিক গাড়ি কিনতে অটো স্পার্কে গিয়েছিলাম। আমরা একটি টয়োটা এলিয়ন বেছে নিয়েছি এবং দলটি উপলব্ধ বিকল্পগুলো স্পষ্টভাবে ব্যাখ্যা করেছে।',
    vehicle_purchased: 'Toyota Allion',
    vehicle_model: 'Allion A20',
    vehicle_year: 2019,
    vehicle_image: '/car-delivery/8.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-06-20',
    location: 'Pabna',
    purchase_date: '2025-05-15',
    customer_occupation: 'Homemaker',
    helpful_count: 22,
    tags: ['First Car', 'Family', 'Purchase Guidance'],
  },
  {
    id: '9',
    customer_name: 'Jahangir Alam',
    customer_name_bn: 'জাহাঙ্গীর আলম',
    rating: 4,
    review_en:
      'I purchased a reconditioned Toyota Axio from Auto Spark. The team explained the reconditioning work and was clear about minor wear items.',
    review_bn:
      'আমি অটো স্পার্ক থেকে একটি রিকন্ডিশনড টয়োটা এক্সিও কিনেছি। দলটি রিকন্ডিশনিং কাজ ব্যাখ্যা করেছে এবং সামান্য ক্ষয় সম্পর্কে স্পষ্ট ছিল।',
    vehicle_purchased: 'Toyota Axio',
    vehicle_model: 'Axio X Grade',
    vehicle_year: 2018,
    vehicle_image: '/car-delivery/9.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-05-12',
    location: 'Naogaon',
    purchase_date: '2025-04-28',
    customer_occupation: 'Pharmacist',
    helpful_count: 18,
    tags: ['Reconditioned', 'Good Value', 'Honest Dealing'],
  },
  {
    id: '10',
    customer_name: 'Imran Khan',
    customer_name_bn: 'ইমরান খান',
    rating: 5,
    review_en:
      'I travelled from Rangpur to buy a Toyota Harrier from Auto Spark. The vehicle matched the photos and the team followed up after the purchase.',
    review_bn:
      'আমি রংপুর থেকে অটো স্পার্কে এসে একটি টয়োটা হ্যারিয়ার কিনেছি। গাড়িটি ছবির সাথে মিলেছিল এবং দলটি কেনার পর যোগাযোগ করেছে।',
    vehicle_purchased: 'Toyota Harrier',
    vehicle_model: 'Harrier Premium',
    vehicle_year: 2023,
    vehicle_image: '/car-delivery/10.webp',
    is_featured: true,
    is_approved: true,
    created_at: '2026-02-14',
    location: 'Rangpur',
    purchase_date: '2026-01-25',
    customer_occupation: 'IT Manager',
    helpful_count: 55,
    tags: ['Long Distance Customer', 'After-Sales', 'Premium SUV'],
  },
  {
    id: '11',
    customer_name: 'Abdur Rahim',
    customer_name_bn: 'আব্দুর রহিম',
    rating: 5,
    review_en:
      'I returned to Auto Spark for another vehicle and chose a Land Cruiser Prado for my construction business. The 4WD capability is well suited to site visits. The team answered my questions about using the vehicle for work and made the process straightforward.',
    review_bn:
      'আমি আবার অটো স্পার্ক থেকে একটি গাড়ি কিনলাম, এবার আমার নির্মাণ ব্যবসার জন্য একটি ল্যান্ড ক্রুজার প্রাডো। সাইট ভিজিটের জন্য ৪WD ক্ষমতা উপযোগী। দলটি কাজের জন্য গাড়ি ব্যবহার সম্পর্কে আমার প্রশ্নের উত্তর দিয়েছে এবং প্রক্রিয়াটি সহজ করেছে।',
    vehicle_purchased: 'Toyota Land Cruiser Prado',
    vehicle_model: 'Prado TZ-G',
    vehicle_year: 2022,
    vehicle_image: '/car-delivery/11.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2026-01-20',
    location: 'Sirajganj',
    purchase_date: '2025-12-15',
    customer_occupation: 'Construction Contractor',
    helpful_count: 41,
    tags: ['Repeat Customer', '4WD', 'Business Use'],
  },
  {
    id: '12',
    customer_name: 'Sadia Rahman',
    customer_name_bn: 'সাদিয়া রহমান',
    rating: 5,
    review_en:
      'I chose a Toyota C-HR Hybrid after discussing my needs with the Auto Spark team. The fuel economy has been useful for daily travel.',
    review_bn:
      'অটো স্পার্ক দলের সাথে আমার চাহিদা নিয়ে আলোচনা করার পর আমি টয়োটা সি-এইচআর হাইব্রিড বেছে নিয়েছি। দৈনন্দিন যাতায়াতে জ্বালানি সাশ্রয় কাজে লেগেছে।',
    vehicle_purchased: 'Toyota C-HR',
    vehicle_model: 'C-HR S Hybrid',
    vehicle_year: 2022,
    vehicle_image: '/car-delivery/12.webp',
    is_featured: false,
    is_approved: true,
    created_at: '2025-11-30',
    location: 'Rajshahi City',
    purchase_date: '2025-10-10',
    customer_occupation: 'Software Engineer',
    helpful_count: 27,
    tags: ['Young Professional', 'Hybrid', 'Stylish'],
  },
];

// ─── Car delivery images from public folder ───
const CAR_DELIVERY_IMAGES: string[] = [
  '/car-delivery/1.webp',
  '/car-delivery/2.webp',
  '/car-delivery/3.webp',
  '/car-delivery/4.webp',
  '/car-delivery/5.webp',
  '/car-delivery/6.webp',
  '/car-delivery/7.webp',
  '/car-delivery/8.webp',
  '/car-delivery/9.webp',
  '/car-delivery/10.webp',
  '/car-delivery/11.webp',
  '/car-delivery/12.webp',
  '/car-delivery/13.webp',
  '/car-delivery/14.webp',
  '/car-delivery/15.webp',
  '/car-delivery/16.webp',
  '/car-delivery/17.webp',
  '/car-delivery/18.webp',
  '/car-delivery/19.webp',
  '/car-delivery/20.webp',
  '/car-delivery/21.webp',
  '/car-delivery/22.webp',
  '/car-delivery/23.webp',
  '/car-delivery/24.webp',
  '/car-delivery/25.webp',
  '/car-delivery/26.webp',
  '/car-delivery/27.webp',
];

const WHATSAPP_SHARE_URL =
  'https://wa.me/8801760401605?text=I%20want%20to%20share%20my%20Auto%20Spark%20experience';
const GOOGLE_REVIEW_URL = 'https://g.page/r/CaGm-WIYxMhGEBM/review';

type SortOption = 'newest' | 'highest' | 'lowest' | 'helpful';
type FilterRating = 0 | 1 | 2 | 3 | 4 | 5;

const localize = (language: string, en: string, bn: string) => (language === 'bn' ? bn : en);

const displayName = (testimonial: CustomerTestimonial, language: string) =>
  language === 'bn' && testimonial.customer_name_bn
    ? testimonial.customer_name_bn
    : testimonial.customer_name;

const reviewText = (testimonial: CustomerTestimonial, language: string) =>
  language === 'bn' && testimonial.review_bn ? testimonial.review_bn : testimonial.review_en;

const formatDate = (value: string | undefined, language: string) =>
  value
    ? new Date(value).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
        year: 'numeric',
        month: 'short',
      })
    : '';

// ─── Editorial review primitives ────────────────────────────────

const StarRating = ({ rating, size = 14 }: { rating: number; size?: number }) => (
  <div className="flex items-center gap-0.5" aria-label={`${rating} / 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={star <= rating ? 'fill-primary text-primary' : 'text-muted-foreground/40'}
        size={size}
        aria-hidden="true"
      />
    ))}
  </div>
);

const StatsOverview = ({
  testimonials,
  language,
}: {
  testimonials: CustomerTestimonial[];
  language: string;
}) => {
  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
      : '0';
  const fiveStarCount = testimonials.filter((t) => t.rating === 5).length;
  const fiveStarPercent =
    testimonials.length > 0 ? Math.round((fiveStarCount / testimonials.length) * 100) : 0;
  const featuredCount = testimonials.filter((t) => t.is_featured).length;

  const stats = [
    {
      icon: Users,
      value: `${testimonials.length}`,
      label: language === 'en' ? 'Reviews Shown' : 'দেখানো রিভিউ',
    },
    {
      icon: Star,
      value: avgRating,
      label: language === 'en' ? 'Average Rating' : 'গড় রেটিং',
    },
    {
      icon: Award,
      value: `${fiveStarPercent}%`,
      label: language === 'en' ? '5-Star Reviews' : '৫-তারা রিভিউ',
    },
    {
      icon: TrendingUp,
      value: `${featuredCount}`,
      label: language === 'en' ? 'Featured Reviews' : 'ফিচার্ড রিভিউ',
    },
  ];

  return (
    <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <ScrollReveal key={stat.label} className="bg-card p-7 sm:p-9" delay={index * 0.04}>
          <div className="flex items-start justify-between">
            <stat.icon className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-[0.24em] text-muted-foreground">
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <p className="mt-12 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {stat.value}
          </p>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {stat.label}
          </p>
        </ScrollReveal>
      ))}
    </div>
  );
};

const RatingBreakdown = ({
  testimonials,
  language,
}: {
  testimonials: CustomerTestimonial[];
  language: string;
}) => {
  const breakdown = [5, 4, 3, 2, 1].map((rating) => {
    const count = testimonials.filter((t) => t.rating === rating).length;
    const percent = testimonials.length > 0 ? Math.round((count / testimonials.length) * 100) : 0;
    return { rating, count, percent };
  });

  return (
    <div className="border border-border bg-card p-7">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">
        {localize(language, 'Rating Breakdown', 'রেটিং বিশ্লেষণ')}
      </p>
      <div className="mt-8 space-y-5">
        {breakdown.map((item) => (
          <div key={item.rating}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-foreground">
                {item.rating}
                <Star className="h-3 w-3 fill-primary text-primary" aria-hidden="true" />
              </span>
              <span className="tabular-nums text-muted-foreground">
                {item.percent}% · {item.count}
              </span>
            </div>
            <div className="h-[2px] bg-border">
              <div className="h-full bg-primary" style={{ width: `${item.percent}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const FeaturedStory = ({
  testimonial: t,
  language,
  onOpen,
}: {
  testimonial: CustomerTestimonial;
  language: string;
  onOpen?: () => void;
}) => (
  <article className="grid bg-card lg:grid-cols-[1.05fr_1fr]">
    <div className="relative min-h-[280px] bg-muted lg:min-h-[420px]">
      <img
        src={t.vehicle_image}
        alt={t.vehicle_purchased || localize(language, 'Vehicle', 'গাড়ি')}
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
        decoding="async"
      />
      <div className="absolute bottom-0 left-0 flex items-center gap-2 bg-black/80 px-4 py-3 text-xs text-white">
        <Car className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>
          {t.vehicle_purchased} {t.vehicle_year && `(${t.vehicle_year})`}
        </span>
      </div>
    </div>
    <div className="flex flex-col p-7 sm:p-9">
      <div className="flex items-start justify-between gap-6">
        <span className="border border-primary px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
          {localize(language, 'Featured', 'ফিচার্ড')}
        </span>
        <StarRating rating={t.rating} size={13} />
      </div>
      <blockquote className="mt-10 font-display text-2xl font-medium leading-snug tracking-tight text-foreground sm:text-3xl">
        “{reviewText(t, language)}”
      </blockquote>
      <div className="mt-8 flex flex-wrap gap-2">
        {(t.tags || []).map((tag) => (
          <span
            key={tag}
            className="border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-6 border-t border-border pt-6">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-foreground">
            {displayName(t, language)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {[t.customer_occupation, t.location].filter(Boolean).join(' · ')}
          </p>
        </div>
        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className="group inline-flex items-center gap-2 border-b border-border pb-1 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {localize(language, 'Open full story', 'পুরো গল্প দেখুন')}
            <span
              className="transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        )}
      </div>
    </div>
  </article>
);

const ReviewCard = ({
  testimonial: t,
  language,
  liked,
  shared,
  onLike,
  onShare,
}: {
  testimonial: CustomerTestimonial;
  language: string;
  liked: boolean;
  shared: boolean;
  onLike: (id: string) => void;
  onShare: (testimonial: CustomerTestimonial) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const review = reviewText(t, language);
  const shouldTruncate = review.length > 200;
  const display = displayName(t, language);

  return (
    <article id={`review-${t.id}`} className="group flex h-full flex-col bg-card">
      <div className="relative aspect-[4/3] bg-muted">
        <img
          src={t.vehicle_image}
          alt={t.vehicle_purchased || localize(language, 'Vehicle', 'গাড়ি')}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
          decoding="async"
        />
        <span className="absolute bottom-0 left-0 bg-card px-3 py-2 text-[11px] font-semibold text-card-foreground">
          {t.vehicle_purchased} {t.vehicle_year && `’${String(t.vehicle_year).slice(2)}`}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-muted text-xs font-semibold text-foreground">
            {display.slice(0, 2)}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-semibold tracking-tight text-foreground">
              {display}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {t.customer_occupation && <span>{t.customer_occupation}</span>}
              {t.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {t.location}
                </span>
              )}
            </p>
          </div>
          <StarRating rating={t.rating} size={12} />
        </div>

        <div className="mt-6 flex-1">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {shouldTruncate && !expanded ? `${review.slice(0, 200)}…` : review}
          </p>
          {shouldTruncate && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="mt-3 border-b border-border pb-1 text-xs font-semibold text-primary transition-colors hover:border-primary"
            >
              {expanded
                ? localize(language, 'Show less', 'কম দেখুন')
                : localize(language, 'Read more', 'আরও পড়ুন')}
            </button>
          )}
        </div>

        {t.tags && t.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-1.5">
            {t.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {formatDate(t.purchase_date || t.created_at, language)}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onLike(t.id)}
              aria-pressed={liked}
              aria-label={localize(
                language,
                'Mark review as helpful',
                'রিভিউটি সহায়ক হিসেবে চিহ্নিত করুন'
              )}
              className={`inline-flex items-center gap-1.5 transition-colors hover:text-primary ${
                liked ? 'text-primary' : ''
              }`}
            >
              <ThumbsUp className="h-3 w-3" aria-hidden="true" />
              <span className="tabular-nums">{t.helpful_count || 0}</span>
            </button>
            <button
              type="button"
              onClick={() => onShare(t)}
              aria-label={localize(language, 'Share review', 'রিভিউ শেয়ার করুন')}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
            >
              {shared ? (
                <Check className="h-3 w-3 text-primary" aria-hidden="true" />
              ) : (
                <Share2 className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{shared ? localize(language, 'Copied', 'কপি হয়েছে') : ''}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

// ═══════════════════════════════════════════════════════
// ─── MAIN PAGE COMPONENT ───
// ═══════════════════════════════════════════════════════
export const TestimonialsPage = () => {
  const { language } = useLanguage();

  const [testimonials, setTestimonials] = useState<CustomerTestimonial[]>([]);
  const [isSampleData, setIsSampleData] = useState(false);
  const [isLoadingTestimonials, setIsLoadingTestimonials] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [filterRating, setFilterRating] = useState<FilterRating>(0);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<CustomerTestimonial | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [sharedId, setSharedId] = useState<string | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  // Fetch testimonials: tries Supabase first, falls back to mock data
  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const { supabase } = await import('../lib/supabase');
        if (!supabase) throw new Error('Supabase not configured');
        const { data, error } = await supabase
          .from('testimonials')
          .select('*')
          .eq('is_approved', true)
          .order('created_at', { ascending: false });

        if (data && data.length > 0 && !error) {
          setTestimonials(data as CustomerTestimonial[]);
          setIsSampleData(false);
        } else {
          setTestimonials(MOCK_TESTIMONIALS);
          setIsSampleData(true);
        }
      } catch {
        setTestimonials(MOCK_TESTIMONIALS);
        setIsSampleData(true);
      } finally {
        setIsLoadingTestimonials(false);
      }
    };
    fetchTestimonials();
  }, []);

  // Keep the story dialog keyboard-accessible and prevent background scroll.
  useEffect(() => {
    if (!selectedTestimonial) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedTestimonial(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedTestimonial]);

  useEffect(
    () => () => {
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
    },
    []
  );

  // Filter & sort logic
  const filteredTestimonials = useMemo(() => {
    let result = [...testimonials];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.customer_name.toLowerCase().includes(q) ||
          (t.customer_name_bn || '').includes(q) ||
          t.review_en.toLowerCase().includes(q) ||
          (t.review_bn || '').includes(q) ||
          (t.vehicle_purchased || '').toLowerCase().includes(q) ||
          (t.vehicle_model || '').toLowerCase().includes(q) ||
          (t.location || '').toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (filterRating > 0) {
      result = result.filter((t) => t.rating === filterRating);
    }

    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'highest':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        result.sort((a, b) => a.rating - b.rating);
        break;
      case 'helpful':
        result.sort((a, b) => (b.helpful_count || 0) - (a.helpful_count || 0));
        break;
    }

    return result;
  }, [testimonials, searchQuery, sortBy, filterRating]);

  const featuredTestimonials = useMemo(
    () => testimonials.filter((t) => t.is_featured),
    [testimonials]
  );

  const sourceLabel =
    language === 'en'
      ? isSampleData
        ? 'Sample reviews'
        : 'Submitted reviews'
      : isSampleData
        ? 'নমুনা রিভিউ'
        : 'জমা দেওয়া রিভিউ';

  const handleLike = (id: string) => {
    const wasLiked = likedIds.has(id);
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setTestimonials((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, helpful_count: (t.helpful_count || 0) + (wasLiked ? -1 : 1) } : t
      )
    );
  };

  const handleShare = async (testimonial: CustomerTestimonial) => {
    const url = `${window.location.origin}${window.location.pathname}#review-${testimonial.id}`;
    const text = `${displayName(testimonial, language)} — ${reviewText(testimonial, language)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Auto Spark BD', text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setSharedId(testimonial.id);
      if (shareTimerRef.current) window.clearTimeout(shareTimerRef.current);
      shareTimerRef.current = window.setTimeout(() => setSharedId(null), 2000);
    } catch {
      // Sharing was cancelled or unavailable; leave the card unchanged.
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterRating(0);
  };

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <EditorialHero
        eyebrow={sourceLabel}
        title={
          language === 'en' ? (
            <>
              Customer <span className="text-primary">Reviews</span>
            </>
          ) : (
            <>
              গ্রাহক <span className="text-primary">রিভিউ</span>
            </>
          )
        }
        description={
          language === 'en'
            ? `Review vehicle purchases and delivery experiences from Auto Spark BD. ${sourceLabel} are shown here.`
            : `অটো স্পার্ক বিডি থেকে গাড়ি কেনা ও ডেলিভারির অভিজ্ঞতা দেখুন। এখানে ${sourceLabel} দেখানো হয়।`
        }
        meta={localize(language, 'Rajshahi · Delivery records', 'রাজশাহী · ডেলিভারি রেকর্ড')}
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <EditorialPrimaryLink href={WHATSAPP_SHARE_URL}>
            {localize(language, 'Share your story', 'আপনার গল্প শেয়ার করুন')}
          </EditorialPrimaryLink>
          <EditorialSecondaryLink href={GOOGLE_REVIEW_URL}>
            {localize(language, 'Google Review', 'গুগল রিভিউ')}
          </EditorialSecondaryLink>
        </div>
      </EditorialHero>

      <section className="border-b border-border bg-card py-14 sm:py-16">
        <div className="container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary sm:text-[11px]">
                {localize(language, '02 / Delivery log', '০২ / ডেলিভারি লগ')}
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {localize(
                  language,
                  'Vehicle delivery photos from Rajshahi',
                  'রাজশাহী থেকে গাড়ি ডেলিভারির ছবি'
                )}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {localize(
                language,
                'Locally hosted images from handovers and showroom visits.',
                'হস্তান্তর ও শোরুম পরিদর্শনের স্থানীয়ভাবে সংরক্ষিত ছবি।'
              )}
            </p>
          </div>
          <div className="-mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex w-max gap-px bg-border">
              {CAR_DELIVERY_IMAGES.map((src, index) => (
                <div key={src} className="relative h-32 w-44 bg-muted sm:h-40 sm:w-56">
                  <img
                    src={src}
                    alt={
                      language === 'en'
                        ? `Delivery photo ${index + 1}`
                        : `ডেলিভারি ছবি ${index + 1}`
                    }
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={localize(language, '03 / At a glance', '০৩ / এক নজরে')}
            title={
              language === 'en' ? 'The numbers behind the stories.' : 'গল্পের পেছনের সংখ্যাগুলো।'
            }
            description={
              language === 'en'
                ? 'A snapshot of the reviews currently shown on this page.'
                : 'এই পেইজে বর্তমানে দেখানো রিভিউগুলোর এক ঝলক।'
            }
          />
          <div className="mt-14">
            <StatsOverview testimonials={testimonials} language={language} />
          </div>
        </div>
      </section>

      {featuredTestimonials.length > 0 && (
        <section className="border-y border-border bg-card py-20 sm:py-28">
          <div className="container">
            <SectionHeading
              eyebrow={localize(language, '04 / Featured', '০৪ / ফিচার্ড')}
              title={language === 'en' ? 'Featured Customer Stories' : 'ফিচার্ড গ্রাহক গল্প'}
              description={
                language === 'en'
                  ? 'A small selection of reviews highlighted by the team.'
                  : 'দলটি করে নির্বাচিত কয়েকটি রিভিউ।'
              }
            />
            <div className="mt-14 grid gap-px border border-border bg-border lg:grid-cols-2">
              {featuredTestimonials.slice(0, 4).map((testimonial) => (
                <FeaturedStory
                  key={testimonial.id}
                  testimonial={testimonial}
                  language={language}
                  onOpen={() => setSelectedTestimonial(testimonial)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20 sm:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={localize(language, '05 / Reviews', '০৫ / রিভিউ')}
            title={language === 'en' ? 'Read the full record.' : 'সম্পূর্ণ রেকর্ড পড়ুন।'}
            description={
              language === 'en'
                ? 'Search by name, vehicle, or location. Filter by rating and sort the results.'
                : 'নাম, গাড়ি বা অবস্থান দিয়ে খুঁজুন। রেটিং দিয়ে ফিল্টার করুন এবং ফলাফল সাজান।'
            }
          />

          <div className="mt-14 grid gap-10 lg:grid-cols-[320px_1fr]">
            <div className="space-y-8">
              <RatingBreakdown testimonials={testimonials} language={language} />

              <div className="border border-border bg-card p-6">
                <label
                  htmlFor="review-search"
                  className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
                >
                  {localize(language, 'Search reviews', 'রিভিউ খুঁজুন')}
                </label>
                <div className="relative mt-4">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="review-search"
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={
                      language === 'en'
                        ? 'Search reviews by name, vehicle, location...'
                        : 'নাম, গাড়ি, অবস্থান দিয়ে খুঁজুন...'
                    }
                    className="h-11 w-full border border-input bg-background pl-10 pr-10 text-sm text-foreground outline-none transition-colors focus:border-primary"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={localize(language, 'Clear search', 'সার্চ মুছুন')}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((value) => !value)}
                  aria-expanded={showFilters}
                  aria-controls="review-filters"
                  className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-2 border px-4 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                    showFilters
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-foreground hover:border-primary hover:text-primary'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                  {localize(language, 'Filter', 'ফিল্টার')}
                </button>

                <AnimatePresence initial={false}>
                  {showFilters && (
                    <motion.div
                      id="review-filters"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-5 border-t border-border pt-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                          {localize(language, 'Filter by rating:', 'রেটিং দিয়ে ফিল্টার:')}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {([0, 5, 4, 3] as FilterRating[]).map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() => setFilterRating(rating)}
                              aria-pressed={filterRating === rating}
                              className={`inline-flex h-8 items-center px-3 text-xs font-semibold transition-colors ${
                                filterRating === rating
                                  ? 'bg-primary text-primary-foreground'
                                  : 'border border-border text-muted-foreground hover:border-primary hover:text-primary'
                              }`}
                            >
                              {rating === 0 ? localize(language, 'All', 'সব') : `${rating} ★`}
                            </button>
                          ))}
                        </div>

                        <label
                          htmlFor="review-sort"
                          className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
                        >
                          {localize(language, 'Sort:', 'সাজান:')}
                        </label>
                        <select
                          id="review-sort"
                          value={sortBy}
                          onChange={(event) => setSortBy(event.target.value as SortOption)}
                          className="mt-3 h-10 w-full border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
                        >
                          <option value="newest">
                            {localize(language, 'Newest First', 'নতুন আগে')}
                          </option>
                          <option value="highest">
                            {localize(language, 'Highest Rated', 'সর্বোচ্চ রেটিং')}
                          </option>
                          <option value="lowest">
                            {localize(language, 'Lowest Rated', 'সর্বনিম্ন রেটিং')}
                          </option>
                          <option value="helpful">
                            {localize(language, 'Most Helpful', 'সবচেয়ে সহায়ক')}
                          </option>
                        </select>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div>
              <div className="flex min-h-6 items-center justify-between border-b border-border pb-4 text-sm">
                {isLoadingTestimonials ? (
                  <span
                    role="status"
                    className="h-4 w-48 animate-pulse bg-muted"
                    aria-label={localize(language, 'Loading reviews', 'রিভিউ লোড হচ্ছে')}
                  />
                ) : (
                  <span className="text-muted-foreground">
                    {language === 'en'
                      ? `Showing ${filteredTestimonials.length} of ${testimonials.length} reviews`
                      : `${testimonials.length} টি রিভিউ থেকে ${filteredTestimonials.length} টি দেখানো হচ্ছে`}
                  </span>
                )}
              </div>

              {isLoadingTestimonials ? (
                <div
                  role="status"
                  aria-label={localize(language, 'Loading reviews', 'রিভিউ লোড হচ্ছে')}
                  className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-3"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="h-[420px] bg-card p-6">
                      <div className="h-4 w-3/4 animate-pulse bg-muted" />
                      <div className="mt-4 h-4 w-full animate-pulse bg-muted" />
                      <div className="mt-2 h-4 w-5/6 animate-pulse bg-muted" />
                      <div className="mt-10 h-24 w-full animate-pulse bg-muted" />
                    </div>
                  ))}
                </div>
              ) : filteredTestimonials.length > 0 ? (
                <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-3">
                  {filteredTestimonials.map((testimonial, index) => (
                    <ScrollReveal key={testimonial.id} delay={(index % 3) * 0.04}>
                      <ReviewCard
                        testimonial={testimonial}
                        language={language}
                        liked={likedIds.has(testimonial.id)}
                        shared={sharedId === testimonial.id}
                        onLike={handleLike}
                        onShare={handleShare}
                      />
                    </ScrollReveal>
                  ))}
                </div>
              ) : (
                <div className="mt-8 border border-border bg-card px-6 py-20 text-center">
                  <Search className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-foreground">
                    {localize(language, 'No reviews found', 'কোন রিভিউ পাওয়া যায়নি')}
                  </h3>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {localize(
                      language,
                      'Try adjusting your search or filters',
                      'আপনার অনুসন্ধান বা ফিল্টার পরিবর্তন করে দেখুন'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 inline-flex h-11 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {localize(language, 'Clear Filters', 'ফিল্টার মুছুন')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card py-20 sm:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={localize(language, '06 / Photos', '০৬ / ছবি')}
            title={localize(language, 'Vehicle Delivery Photos', 'গাড়ি ডেলিভারির ছবি')}
            description={
              language === 'en'
                ? 'A selection of locally hosted delivery photos from Auto Spark BD.'
                : 'অটো স্পার্ক বিডির স্থানীয়ভাবে সংরক্ষিত ডেলিভারি ছবির একটি নির্বাচন।'
            }
          />
          <div className="mt-14 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-5">
            {CAR_DELIVERY_IMAGES.map((src, index) => (
              <div key={src} className="group relative aspect-[4/3] bg-muted">
                <img
                  src={src}
                  alt={
                    language === 'en' ? `Delivery photo ${index + 1}` : `ডেলিভারি ছবি ${index + 1}`
                  }
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 flex items-end bg-black/70 p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                    <Heart className="h-3 w-3 fill-primary text-primary" aria-hidden="true" />
                    {localize(language, 'Delivery Photo', 'ডেলিভারি ছবি')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container">
          <SectionHeading
            eyebrow={localize(language, '07 / Why Auto Spark', '০৭ / কেন অটো স্পার্ক')}
            title={
              language === 'en'
                ? 'Why Customers Choose Auto Spark'
                : 'গ্রাহকরা কেন অটো স্পার্ক বেছে নেন'
            }
          />
          <div className="mt-14 grid gap-px border border-border bg-border md:grid-cols-3">
            {[
              {
                icon: Shield,
                title: localize(language, 'Local Showroom', 'স্থানীয় শোরুম'),
                description:
                  language === 'en'
                    ? 'Visit our showroom and service center in Rajshahi.'
                    : 'রাজশাহীতে আমাদের শোরুম ও সার্ভিস সেন্টারে আসুন।',
              },
              {
                icon: Car,
                title: localize(language, 'Vehicle Options', 'গাড়ির বিকল্প'),
                description:
                  language === 'en'
                    ? 'Explore available vehicles and delivery options.'
                    : 'উপলব্ধ গাড়ি ও ডেলিভারির বিকল্প দেখুন।',
              },
              {
                icon: Heart,
                title: localize(language, 'Customer Stories', 'গ্রাহকের গল্প'),
                description:
                  language === 'en'
                    ? 'Read reviews and share your own experience.'
                    : 'রিভিউ পড়ুন এবং নিজের অভিজ্ঞতা শেয়ার করুন।',
              },
            ].map(({ icon: Icon, title, description }, index) => (
              <ScrollReveal key={title} className="bg-background p-8" delay={index * 0.04}>
                <div className="flex items-start justify-between">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-[10px] font-semibold tracking-[0.24em] text-muted-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-12 font-display text-2xl font-semibold tracking-tight text-foreground">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <EditorialCtaBand
        eyebrow={localize(language, '08 / Your story', '০৮ / আপনার গল্প')}
        title={
          language === 'en' ? 'Bought a Car from Auto Spark?' : 'অটো স্পার্ক থেকে গাড়ি কিনেছেন?'
        }
        description={
          language === 'en'
            ? 'We would love to hear about your experience! Share your story and help others make informed decisions.'
            : 'আমরা আপনার অভিজ্ঞতা শুনতে চাই! আপনার গল্প শেয়ার করুন এবং অন্যদের সঠিক সিদ্ধান্ত নিতে সাহায্য করুন।'
        }
        primary={{
          href: WHATSAPP_SHARE_URL,
          label: (
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {localize(language, 'Share via WhatsApp', 'হোয়াটসঅ্যাপে শেয়ার করুন')}
            </span>
          ),
        }}
        secondary={{
          href: GOOGLE_REVIEW_URL,
          label: (
            <span className="inline-flex items-center gap-2">
              <Star className="h-4 w-4" aria-hidden="true" />
              {localize(language, 'Leave a Google Review', 'গুগল রিভিউ দিন')}
            </span>
          ),
        }}
      />

      <AnimatePresence>
        {selectedTestimonial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setSelectedTestimonial(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={localize(language, 'Customer story', 'গ্রাহকের গল্প')}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto border border-border bg-background"
            >
              <button
                type="button"
                onClick={() => setSelectedTestimonial(null)}
                aria-label={localize(language, 'Close story', 'গল্প বন্ধ করুন')}
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center bg-card text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <FeaturedStory testimonial={selectedTestimonial} language={language} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestimonialsPage;

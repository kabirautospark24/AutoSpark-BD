import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Quote,
  Search,
  Filter,
  // ChevronDown,
  Car,
  Calendar,
  ThumbsUp,
  Award,
  Shield,
  Heart,
  Share2,
  Users,
  Truck,
  TrendingUp,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Testimonial } from '../types';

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

// ─── Star Rating Component ───
const StarRating = ({ rating, size = 16 }: { rating: number; size?: number }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={star <= rating ? 'fill-primary text-primary' : 'text-muted-foreground/40'}
        size={size}
      />
    ))}
  </div>
);

// ─── Typewriter (fast, looping) ───
const Typewriter: React.FC<{
  text: string;
  speed?: number;
  pause?: number;
  className?: string;
}> = ({ text, speed = 25, pause = 900, className = '' }) => {
  const [pos, setPos] = useState(0);
  const indexRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // clear any existing timers
    if (timerRef.current) window.clearTimeout(timerRef.current);
    indexRef.current = 0;
    setPos(0);

    const tick = () => {
      indexRef.current += 1;
      if (indexRef.current <= text.length) {
        setPos(indexRef.current);
        timerRef.current = window.setTimeout(tick, speed);
      } else {
        // finished typing; pause, then restart
        timerRef.current = window.setTimeout(() => {
          indexRef.current = 0;
          setPos(0);
          timerRef.current = window.setTimeout(tick, speed);
        }, pause);
      }
    };

    // start typing
    timerRef.current = window.setTimeout(tick, speed);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [text, speed, pause]);

  return (
    <span className={className} aria-hidden={false}>
      {text.slice(0, pos)}
      <motion.span
        aria-hidden
        initial={{ opacity: 1 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ repeat: Infinity, duration: 0.7 }}
        className="inline-block w-[1ch]"
      >
        |
      </motion.span>
    </span>
  );
};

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
    <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-border bg-card p-5 text-center shadow-sm md:p-6"
        >
          <stat.icon className="mx-auto mb-3 h-8 w-8 text-primary" />
          <div className="mb-1 text-2xl font-bold text-foreground md:text-3xl">{stat.value}</div>
          <div className="text-sm text-muted-foreground">{stat.label}</div>
        </motion.div>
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
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <h3 className="mb-4 text-lg font-semibold text-foreground">
        {language === 'en' ? 'Rating Breakdown' : 'রেটিং বিশ্লেষণ'}
      </h3>
      <div className="space-y-3">
        {breakdown.map((item) => (
          <div key={item.rating} className="flex items-center gap-3">
            <div className="flex w-14 shrink-0 items-center gap-1">
              <span className="text-sm font-medium text-foreground">{item.rating}</span>
              <Star className="fill-primary text-primary" size={14} />
            </div>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                whileInView={{ width: `${item.percent}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">
              {item.percent}%
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const FeaturedTestimonialCard = ({
  testimonial: t,
  language,
}: {
  testimonial: CustomerTestimonial;
  language: string;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.6 }}
    viewport={{ once: true }}
    className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lg"
  >
    <div className="absolute right-4 top-4 z-10">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-lg">
        <Award size={12} />
        {language === 'en' ? 'FEATURED' : 'ফিচার্ড'}
      </span>
    </div>

    <div className="flex flex-col">
      {t.vehicle_image && (
        <div className="relative w-full">
          <img
            src={t.vehicle_image}
            alt={t.vehicle_purchased || 'Vehicle'}
            className="h-auto w-full object-contain"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
          {t.vehicle_purchased && (
            <div className="absolute bottom-4 left-4">
              <div className="flex items-center gap-2">
                <Car size={16} className="text-primary" />
                <span className="rounded-lg bg-card/80 px-2 py-1 text-sm font-semibold text-card-foreground backdrop-blur-sm">
                  {t.vehicle_purchased} {t.vehicle_year && `(${t.vehicle_year})`}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col justify-center p-6 md:p-8">
        <Quote className="mb-4 h-8 w-8 text-primary/30" />
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          "{language === 'bn' && t.review_bn ? t.review_bn : t.review_en}"
        </p>

        {t.gallery && t.gallery.length > 0 && (
          <div className="mb-4 flex items-center gap-3 overflow-x-auto">
            {t.gallery.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${language === 'bn' && t.customer_name_bn ? t.customer_name_bn : t.customer_name} - ${i + 1}`}
                className="h-12 w-20 flex-shrink-0 rounded-md border border-border object-cover shadow-sm"
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 bg-muted text-sm font-semibold text-primary">
            {(language === 'bn' && t.customer_name_bn ? t.customer_name_bn : t.customer_name).slice(
              0,
              2
            )}
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-foreground">
              {language === 'bn' && t.customer_name_bn ? t.customer_name_bn : t.customer_name}
            </h4>
            <div className="mt-0.5 flex items-center gap-2">
              <StarRating rating={t.rating} size={14} />
            </div>
            {t.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin size={10} /> {t.location}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const TestimonialCard = ({
  testimonial: t,
  index,
  language,
  onLike,
}: {
  testimonial: CustomerTestimonial;
  index: number;
  language: string;
  onLike: (id: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const review = language === 'bn' && t.review_bn ? t.review_bn : t.review_en;
  const shouldTruncate = review.length > 200;
  const displayName =
    language === 'bn' && t.customer_name_bn ? t.customer_name_bn : t.customer_name;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.1 }}
      viewport={{ once: true, margin: '-50px' }}
      className="group relative overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl"
    >
      {t.vehicle_image && (
        <div className="relative w-full overflow-hidden">
          <img
            src={t.vehicle_image}
            alt={t.vehicle_purchased || 'Vehicle'}
            className="h-auto w-full object-contain transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          {t.vehicle_purchased && (
            <div className="absolute bottom-3 left-3">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-card/80 px-2.5 py-1 text-xs font-semibold text-card-foreground backdrop-blur-sm">
                <Car size={12} className="text-primary" />
                {t.vehicle_purchased} {t.vehicle_year && `'${String(t.vehicle_year).slice(2)}`}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-5">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 bg-muted text-xs font-semibold text-primary">
            {displayName.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="truncate text-sm font-semibold text-foreground">{displayName}</h4>
            <div className="flex items-center gap-2 text-muted-foreground">
              {t.customer_occupation && <span className="text-xs">{t.customer_occupation}</span>}
              {t.location && (
                <span className="flex items-center gap-0.5 text-xs">
                  <MapPin size={9} /> {t.location}
                </span>
              )}
            </div>
          </div>
          <StarRating rating={t.rating} size={13} />
        </div>

        <div className="mb-3">
          <Quote className="mb-1 h-4 w-4 text-primary/30" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {shouldTruncate && !expanded ? `${review.slice(0, 200)}...` : review}
          </p>
          {shouldTruncate && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-1 text-xs font-medium text-primary hover:text-primary/80"
            >
              {expanded
                ? language === 'en'
                  ? 'Show less'
                  : 'কম দেখুন'
                : language === 'en'
                  ? 'Read more'
                  : 'আরও পড়ুন'}
            </button>
          )}
        </div>

        {t.tags && t.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {t.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border pt-3 text-muted-foreground">
          <span className="text-xs">
            <Calendar size={11} className="mr-1 inline" />
            {t.purchase_date
              ? new Date(t.purchase_date).toLocaleDateString(
                  language === 'bn' ? 'bn-BD' : 'en-US',
                  { year: 'numeric', month: 'short' }
                )
              : new Date(t.created_at).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                  year: 'numeric',
                  month: 'short',
                })}
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onLike(t.id)}
              className="flex items-center gap-1 text-xs transition-colors hover:text-primary"
            >
              <ThumbsUp size={12} /> {t.helpful_count || 0}
            </button>
            <button className="text-xs transition-colors hover:text-primary">
              <Share2 size={12} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Filter/Sort Controls ───
type SortOption = 'newest' | 'highest' | 'lowest' | 'helpful';
type FilterRating = 0 | 1 | 2 | 3 | 4 | 5;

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
  const topRef = useRef<HTMLDivElement>(null);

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

  // Filter & sort logic
  const filteredTestimonials = useMemo(() => {
    let result = [...testimonials];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.customer_name.toLowerCase().includes(q) ||
          t.review_en.toLowerCase().includes(q) ||
          (t.vehicle_purchased || '').toLowerCase().includes(q) ||
          (t.location || '').toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Rating filter
    if (filterRating > 0) {
      result = result.filter((t) => t.rating === filterRating);
    }

    // Sort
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
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setTestimonials((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, helpful_count: (t.helpful_count || 0) + (likedIds.has(id) ? -1 : 1) }
          : t
      )
    );
  };

  return (
    <div ref={topRef} className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden pb-12 pt-24 md:pb-16 md:pt-32">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-background" />
        <div className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2"
            >
              <Star className="fill-primary text-primary" size={16} />
              <span className="text-sm font-semibold text-primary">{sourceLabel}</span>
            </motion.div>

            <h1 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl lg:text-6xl">
              {language === 'en' ? (
                <>
                  Customer <span className="text-primary">Reviews</span>
                </>
              ) : (
                <>
                  গ্রাহক <span className="text-primary">রিভিউ</span>
                </>
              )}
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
              {language === 'en'
                ? `Review vehicle purchases and delivery experiences from Auto Spark BD. ${sourceLabel} are shown here.`
                : `অটো স্পার্ক বিডি থেকে গাড়ি কেনা ও ডেলিভারির অভিজ্ঞতা দেখুন। এখানে ${sourceLabel} দেখানো হয়।`}
            </p>

            {featuredTestimonials.length > 0 && (
              <section className="relative overflow-hidden pb-12 pt-12 md:pb-20 md:pt-16">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                <div className="absolute left-0 right-0 top-0 h-96 bg-[url('/hero/hero-poster.webp')] bg-center bg-contain opacity-40 transition-opacity sm:h-[600px] md:h-[700px] md:opacity-0 lg:opacity-100" />
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
                </div>
                <div className="relative z-10 flex flex-col items-center py-20 text-center sm:py-32 md:py-36">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="w-full max-w-2xl"
                  >
                    <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5">
                      <Star className="fill-primary text-primary" size={14} />
                      <span className="text-sm font-medium text-primary">
                        {language === 'en' ? 'FEATURED' : 'ফিচার্ড'}
                      </span>
                    </div>
                    <div className="mb-4 flex items-center justify-center gap-2 text-2xl font-bold text-foreground md:text-3xl">
                      <Award className="text-primary" size={20} />
                      {language === 'en' ? 'Featured Customer Story' : 'ফিচার্ড গ্রাহক গল্প'}
                    </div>
                    <blockquote className="mb-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
                      "
                      {language === 'bn' && featuredTestimonials[0].review_bn
                        ? featuredTestimonials[0].review_bn
                        : featuredTestimonials[0].review_en}
                      "
                    </blockquote>
                    <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground sm:flex-row">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-primary/20 bg-muted text-sm font-semibold text-primary">
                        {(language === 'bn' && featuredTestimonials[0].customer_name_bn
                          ? featuredTestimonials[0].customer_name_bn
                          : featuredTestimonials[0].customer_name
                        ).slice(0, 2)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">
                          {language === 'bn' && featuredTestimonials[0].customer_name_bn
                            ? featuredTestimonials[0].customer_name_bn
                            : featuredTestimonials[0].customer_name}
                        </h4>
                        <p>
                          {featuredTestimonials[0].vehicle_purchased ||
                            (language === 'en' ? 'Vehicle' : 'গাড়ি')}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                  <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
                    <StarRating rating={featuredTestimonials[0].rating} size={16} />
                  </div>
                </div>
              </section>
            )}

            <motion.div
              role="status"
              aria-label={
                language === 'en'
                  ? 'Vehicle delivery photos from Rajshahi'
                  : 'রাজশাহী থেকে গাড়ি ডেলিভারির ছবি'
              }
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mb-6 flex max-w-[92vw] flex-wrap items-center justify-center gap-3 rounded-full border border-border bg-card px-4 py-3 shadow-sm sm:inline-flex sm:px-6"
            >
              <Truck className="shrink-0 text-primary" size={22} />
              <Typewriter
                text={
                  language === 'en'
                    ? 'Vehicle delivery photos from Rajshahi'
                    : 'রাজশাহী থেকে গাড়ি ডেলিভারির ছবি'
                }
                speed={12}
                className="min-w-0 break-words text-lg font-semibold text-foreground sm:text-2xl md:text-3xl"
              />
            </motion.div>

            <div className="mb-6 mt-6">
              <div className="-mx-4 overflow-x-auto px-4">
                <div className="flex items-center gap-3">
                  {CAR_DELIVERY_IMAGES.map((src, i) => (
                    <div
                      key={src}
                      className="h-24 w-36 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-muted md:h-28 md:w-44 lg:h-32 lg:w-52"
                    >
                      <img
                        src={src}
                        alt={
                          language === 'en' ? `Delivery photo ${i + 1}` : `ডেলিভারি ছবি ${i + 1}`
                        }
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 md:gap-4">
              {[
                { icon: Shield, label: language === 'en' ? 'Local showroom' : 'স্থানীয় শোরুম' },
                { icon: Car, label: language === 'en' ? 'Vehicle purchases' : 'গাড়ি কেনা' },
                { icon: Heart, label: language === 'en' ? 'Customer stories' : 'গ্রাহকের গল্প' },
              ].map((badge) => (
                <span
                  key={badge.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  <badge.icon size={13} className="text-primary" />
                  {badge.label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto -mt-2 mb-10 px-4 md:mb-14">
        <StatsOverview testimonials={testimonials} language={language} />
      </section>

      {featuredTestimonials.length > 0 && (
        <section className="container mx-auto mb-12 px-4 md:mb-16">
          <motion.h2
            className="mb-6 text-xl font-bold text-foreground md:text-2xl"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <Award className="mr-2 inline text-primary" size={22} />
            {language === 'en' ? 'Featured Customer Stories' : 'ফিচার্ড গ্রাহক গল্প'}
          </motion.h2>
          <div className="grid gap-6 md:grid-cols-2">
            {featuredTestimonials.slice(0, 4).map((t) => (
              <FeaturedTestimonialCard key={t.id} testimonial={t} language={language} />
            ))}
          </div>
        </section>
      )}

      <section className="container mx-auto mb-10 px-4">
        <div className="grid gap-6 lg:grid-cols-3">
          <RatingBreakdown testimonials={testimonials} language={language} />

          <div className="space-y-4 lg:col-span-2">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={18}
                />
                <input
                  type="text"
                  placeholder={
                    language === 'en'
                      ? 'Search reviews by name, vehicle, location...'
                      : 'নাম, গাড়ি, অবস্থান দিয়ে খুঁজুন...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 rounded-xl border px-4 transition-colors ${
                  showFilters
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/40'
                }`}
              >
                <Filter size={16} />
                <span className="hidden text-sm sm:inline">
                  {language === 'en' ? 'Filter' : 'ফিল্টার'}
                </span>
              </button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-medium text-muted-foreground">
                        {language === 'en' ? 'Filter by rating:' : 'রেটিং দিয়ে ফিল্টার:'}
                      </span>
                      {([0, 5, 4, 3] as FilterRating[]).map((r) => (
                        <button
                          key={r}
                          onClick={() => setFilterRating(r)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            filterRating === r
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:bg-muted/70'
                          }`}
                        >
                          {r === 0 ? (language === 'en' ? 'All' : 'সব') : `${r} ★`}
                        </button>
                      ))}

                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">
                          {language === 'en' ? 'Sort:' : 'সাজান:'}
                        </span>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as SortOption)}
                          className="rounded-lg border border-border bg-muted px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none"
                        >
                          <option value="newest">
                            {language === 'en' ? 'Newest First' : 'নতুন আগে'}
                          </option>
                          <option value="highest">
                            {language === 'en' ? 'Highest Rated' : 'সর্বোচ্চ রেটিং'}
                          </option>
                          <option value="lowest">
                            {language === 'en' ? 'Lowest Rated' : 'সর্বনিম্ন রেটিং'}
                          </option>
                          <option value="helpful">
                            {language === 'en' ? 'Most Helpful' : 'সবচেয়ে সহায়ক'}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isLoadingTestimonials ? (
              <div
                className="h-5 w-48 animate-pulse rounded bg-muted"
                role="status"
                aria-label={language === 'en' ? 'Loading reviews' : 'রিভিউ লোড হচ্ছে'}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                {language === 'en'
                  ? `Showing ${filteredTestimonials.length} of ${testimonials.length} reviews`
                  : `${testimonials.length} টি রিভিউ থেকে ${filteredTestimonials.length} টি দেখানো হচ্ছে`}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-16 md:pb-20">
        {isLoadingTestimonials ? (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label={language === 'en' ? 'Loading reviews' : 'রিভিউ লোড হচ্ছে'}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse space-y-4 rounded-2xl border border-border bg-card p-6"
              >
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-4 w-full rounded bg-muted" />
                <div className="h-4 w-5/6 rounded bg-muted" />
                <div className="h-10 w-32 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        ) : filteredTestimonials.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTestimonials.map((t, i) => (
              <TestimonialCard
                key={t.id}
                testimonial={t}
                index={i}
                language={language}
                onLike={handleLike}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-border bg-card py-20 text-center"
          >
            <Search className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
            <h3 className="mb-2 text-lg font-semibold text-foreground">
              {language === 'en' ? 'No reviews found' : 'কোন রিভিউ পাওয়া যায়নি'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'en'
                ? 'Try adjusting your search or filters'
                : 'আপনার অনুসন্ধান বা ফিল্টার পরিবর্তন করে দেখুন'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterRating(0);
              }}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {language === 'en' ? 'Clear Filters' : 'ফিল্টার মুছুন'}
            </button>
          </motion.div>
        )}
      </section>

      <section className="container mx-auto px-4 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-8 text-center"
        >
          <h2 className="mb-3 text-xl font-bold text-foreground md:text-2xl">
            {language === 'en' ? 'Vehicle Delivery Photos' : 'গাড়ি ডেলিভারির ছবি'}
          </h2>
          <p className="mx-auto max-w-2xl text-sm text-muted-foreground md:text-base">
            {language === 'en'
              ? 'A selection of locally hosted delivery photos from Auto Spark BD.'
              : 'অটো স্পার্ক বিডির স্থানীয়ভাবে সংরক্ষিত ডেলিভারি ছবির একটি নির্বাচন।'}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {CAR_DELIVERY_IMAGES.map((src, i) => (
            <motion.div
              key={src}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true, margin: '-30px' }}
              className="group relative overflow-hidden rounded-2xl border border-border"
            >
              <div className="relative w-full overflow-hidden bg-muted">
                <div style={{ paddingTop: '66.6667%' }} className="w-full" />
                <img
                  src={src}
                  alt={language === 'en' ? `Delivery photo ${i + 1}` : `ডেলিভারি ছবি ${i + 1}`}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-background">
                    <Heart size={12} className="fill-primary text-primary" />
                    {language === 'en' ? 'Delivery Photo' : 'ডেলিভারি ছবি'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-4 text-2xl font-bold text-foreground md:text-3xl">
              {language === 'en'
                ? 'Bought a Car from Auto Spark?'
                : 'অটো স্পার্ক থেকে গাড়ি কিনেছেন?'}
            </h2>
            <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg">
              {language === 'en'
                ? 'We would love to hear about your experience! Share your story and help others make informed decisions.'
                : 'আমরা আপনার অভিজ্ঞতা শুনতে চাই! আপনার গল্প শেয়ার করুন এবং অন্যদের সঠিক সিদ্ধান্ত নিতে সাহায্য করুন।'}
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <motion.a
                href="https://wa.me/8801760401605?text=I%20want%20to%20share%20my%20Auto%20Spark%20experience"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Phone size={18} />
                {language === 'en' ? 'Share via WhatsApp' : 'হোয়াটসঅ্যাপে শেয়ার করুন'}
              </motion.a>
              <motion.a
                href="https://g.page/r/CaGm-WIYxMhGEBM/review"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Star size={18} />
                {language === 'en' ? 'Leave a Google Review' : 'গুগল রিভিউ দিন'}
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12 md:py-16">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="mb-8 text-xl font-bold text-foreground md:text-2xl">
            {language === 'en'
              ? 'Why Customers Choose Auto Spark'
              : 'গ্রাহকরা কেন অটো স্পার্ক বেছে নেন'}
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Shield,
                title: language === 'en' ? 'Local Showroom' : 'স্থানীয় শোরুম',
                description:
                  language === 'en'
                    ? 'Visit our showroom and service center in Rajshahi.'
                    : 'রাজশাহীতে আমাদের শোরুম ও সার্ভিস সেন্টারে আসুন।',
              },
              {
                icon: Car,
                title: language === 'en' ? 'Vehicle Options' : 'গাড়ির বিকল্প',
                description:
                  language === 'en'
                    ? 'Explore available vehicles and delivery options.'
                    : 'উপলব্ধ গাড়ি ও ডেলিভারির বিকল্প দেখুন।',
              },
              {
                icon: Heart,
                title: language === 'en' ? 'Customer Stories' : 'গ্রাহকের গল্প',
                description:
                  language === 'en'
                    ? 'Read reviews and share your own experience.'
                    : 'রিভিউ পড়ুন এবং নিজের অভিজ্ঞতা শেয়ার করুন।',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <item.icon className="mx-auto mb-4 h-10 w-10 text-primary" />
                <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <AnimatePresence>
        {selectedTestimonial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedTestimonial(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
            >
              <button
                onClick={() => setSelectedTestimonial(null)}
                className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X size={20} />
              </button>
              <FeaturedTestimonialCard testimonial={selectedTestimonial} language={language} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestimonialsPage;

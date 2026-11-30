import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Battery,
  Calendar,
  Car,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Cog,
  Droplet,
  MessageCircle,
  Paintbrush,
  Search,
  Settings,
  Shield,
  Sparkles,
  SprayCan,
  Timer,
  Wrench,
  Wind,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

type Localized = { en: string; bn: string };
type LanguageCode = keyof Localized;

const tx = (value: Localized, language: LanguageCode) => value[language];

interface Service {
  id: string;
  name: Localized;
  description: Localized;
  icon: LucideIcon;
  basePrice: number;
  duration: Localized;
  category: 'maintenance' | 'detailing' | 'repair' | 'specialty';
  popular?: boolean;
  features: Localized[];
}

interface ServicePackage {
  id: string;
  name: Localized;
  tier: 'basic' | 'standard' | 'premium';
  price: number;
  services: string[];
  features: Localized[];
  recommended?: boolean;
}

interface Technician {
  id: string;
  name: string;
  role: Localized;
  image: string;
  experience: number;
  specialties: Localized[];
}

interface FAQ {
  id: string;
  question: Localized;
  answer: Localized;
}

interface StoredBooking {
  id?: string;
  status?: string;
}

interface ServiceStatus {
  id: string;
  status: string;
  found: boolean;
}

const services: Service[] = [
  {
    id: 'brake-oil-change',
    name: { en: 'Brake Oil Change', bn: 'ব্রেক অয়েল চেঞ্জ' },
    description: {
      en: 'Complete brake fluid replacement for optimal braking performance and safety.',
      bn: 'নিরাপদ ও কার্যকর ব্রেকিংয়ের জন্য সম্পূর্ণ ব্রেক ফ্লুইড প্রতিস্থাপন।',
    },
    icon: Droplet,
    basePrice: 1500,
    duration: { en: '30-45 min', bn: '৩০-৪৫ মিনিট' },
    category: 'maintenance',
    popular: true,
    features: [
      { en: 'DOT 4 brake fluid', bn: 'DOT 4 ব্রেক ফ্লুইড' },
      { en: 'System bleeding', bn: 'সিস্টেম ব্লিডিং' },
      { en: 'Pressure test', bn: 'প্রেসার টেস্ট' },
      { en: 'Safety inspection', bn: 'নিরাপত্তা পরিদর্শন' },
    ],
  },
  {
    id: 'master-service',
    name: { en: 'Master Service', bn: 'মাস্টার সার্ভিস' },
    description: {
      en: 'Comprehensive vehicle maintenance including oil change, filter replacement, and full inspection.',
      bn: 'অয়েল চেঞ্জ, ফিল্টার প্রতিস্থাপন এবং পূর্ণ পরিদর্শন সহ সম্পূর্ণ যানবাহন রক্ষণাবেক্ষণ।',
    },
    icon: Settings,
    basePrice: 4000,
    duration: { en: '2-3 hours', bn: '২-৩ ঘণ্টা' },
    category: 'maintenance',
    popular: true,
    features: [
      { en: 'Engine oil change', bn: 'ইঞ্জিন অয়েল চেঞ্জ' },
      { en: 'All filters replaced', bn: 'সব ফিল্টার প্রতিস্থাপন' },
      { en: 'Fluid top-up', bn: 'ফ্লুইড টপ-আপ' },
      { en: 'Multi-point inspection', bn: 'বহু-পয়েন্ট পরিদর্শন' },
    ],
  },
  {
    id: 'super-master-service',
    name: { en: 'Super Master Service', bn: 'সুপার মাস্টার সার্ভিস' },
    description: {
      en: 'Premium complete service package with advanced diagnostics and premium fluids.',
      bn: 'উন্নত ডায়াগনস্টিকস ও প্রিমিয়াম ফ্লুইড সহ সম্পূর্ণ প্রিমিয়াম সার্ভিস প্যাকেজ।',
    },
    icon: Sparkles,
    basePrice: 5500,
    duration: { en: '3-4 hours', bn: '৩-৪ ঘণ্টা' },
    category: 'maintenance',
    popular: true,
    features: [
      { en: 'All Master features', bn: 'মাস্টার সার্ভিসের সব সুবিধা' },
      { en: 'Premium synthetic oil', bn: 'প্রিমিয়াম সিনথেটিক অয়েল' },
      { en: 'Complete diagnostics', bn: 'সম্পূর্ণ ডায়াগনস্টিকস' },
      { en: 'Interior cleaning', bn: 'ইন্টেরিয়র ক্লিনিং' },
    ],
  },
  {
    id: 'battery-service',
    name: { en: 'Battery Service', bn: 'ব্যাটারি সার্ভিস' },
    description: {
      en: 'Complete battery testing, terminal cleaning, and electrical system check.',
      bn: 'সম্পূর্ণ ব্যাটারি টেস্ট, টার্মিনাল ক্লিনিং এবং বৈদ্যুতিক সিস্টেম চেক।',
    },
    icon: Battery,
    basePrice: 4500,
    duration: { en: '1-2 hours', bn: '১-২ ঘণ্টা' },
    category: 'maintenance',
    features: [
      { en: 'Battery load test', bn: 'ব্যাটারি লোড টেস্ট' },
      { en: 'Terminal cleaning', bn: 'টার্মিনাল ক্লিনিং' },
      { en: 'Charging system check', bn: 'চার্জিং সিস্টেম চেক' },
      { en: 'Replacement if needed', bn: 'প্রয়োজনে প্রতিস্থাপন' },
    ],
  },
  {
    id: 'brake-service',
    name: { en: 'Brake Service', bn: 'ব্রেক সার্ভিস' },
    description: {
      en: 'Professional brake inspection, pad check, and adjustment for safe stopping.',
      bn: 'নিরাপদ থামার জন্য পেশাদার ব্রেক পরিদর্শন, প্যাড চেক এবং সমন্বয়।',
    },
    icon: CircleDot,
    basePrice: 600,
    duration: { en: '45 min', bn: '৪৫ মিনিট' },
    category: 'maintenance',
    features: [
      { en: 'Brake pad inspection', bn: 'ব্রেক প্যাড পরিদর্শন' },
      { en: 'Rotor check', bn: 'রোটর চেক' },
      { en: 'Adjustment', bn: 'সমন্বয়' },
      { en: 'Performance test', bn: 'কর্মক্ষমতা টেস্ট' },
    ],
  },
  {
    id: 'wash',
    name: { en: 'Car Wash', bn: 'কার ওয়াশ' },
    description: {
      en: 'Professional exterior wash with quality cleaning products.',
      bn: 'মানসম্পন্ন ক্লিনিং প্রডাক্ট দিয়ে পেশাদার বাহ্যিক ওয়াশ।',
    },
    icon: SprayCan,
    basePrice: 500,
    duration: { en: '30 min', bn: '৩০ মিনিট' },
    category: 'detailing',
    features: [
      { en: 'Exterior wash', bn: 'বাহ্যিক ওয়াশ' },
      { en: 'Wheel cleaning', bn: 'চাকা পরিষ্কার' },
      { en: 'Window cleaning', bn: 'জানালা পরিষ্কার' },
      { en: 'Quick dry', bn: 'দ্রুত শুকানো' },
    ],
  },
  {
    id: 'ac-service',
    name: { en: 'A/C Service', bn: 'এসি সার্ভিস' },
    description: {
      en: 'Complete air conditioning system service and refrigerant recharge.',
      bn: 'সম্পূর্ণ এয়ার কন্ডিশনিং সিস্টেম সার্ভিস ও রেফ্রিজারেন্ট রিচার্জ।',
    },
    icon: Wind,
    basePrice: 2000,
    duration: { en: '1-2 hours', bn: '১-২ ঘণ্টা' },
    category: 'maintenance',
    popular: true,
    features: [
      { en: 'System diagnostic', bn: 'সিস্টেম ডায়াগনস্টিক' },
      { en: 'Gas recharge', bn: 'গ্যাস রিচার্জ' },
      { en: 'Leak detection', bn: 'লিক শনাক্তকরণ' },
      { en: 'Filter cleaning', bn: 'ফিল্টার ক্লিনিং' },
    ],
  },
  {
    id: 'engine-overhauling',
    name: { en: 'Engine Overhauling', bn: 'ইঞ্জিন ওভারহলিং' },
    description: {
      en: 'Complete engine rebuild and restoration for optimal performance.',
      bn: 'কার্যকর কর্মক্ষমতার জন্য সম্পূর্ণ ইঞ্জিন রিবিল্ড ও পুনরুদ্ধার।',
    },
    icon: Cog,
    basePrice: 8500,
    duration: { en: '3-5 days', bn: '৩-৫ দিন' },
    category: 'repair',
    popular: true,
    features: [
      { en: 'Complete teardown', bn: 'সম্পূর্ণ খোলা' },
      { en: 'Parts replacement', bn: 'পার্টস প্রতিস্থাপন' },
      { en: 'Precision assembly', bn: 'নিখুঁত সংযোজন' },
      { en: 'Performance testing', bn: 'কর্মক্ষমতা টেস্ট' },
    ],
  },
  {
    id: 'gearbox-openfitting',
    name: { en: 'Gear Box Open/Fitting', bn: 'গিয়ারবক্স খোলা/ফিটিং' },
    description: {
      en: 'Professional gearbox inspection, repair, and reassembly service.',
      bn: 'পেশাদার গিয়ারবক্স পরিদর্শন, মেরামত ও পুনরায় সংযোজন সেবা।',
    },
    icon: Settings,
    basePrice: 5500,
    duration: { en: '1-2 days', bn: '১-২ দিন' },
    category: 'repair',
    features: [
      { en: 'Gearbox removal', bn: 'গিয়ারবক্স অপসারণ' },
      { en: 'Internal inspection', bn: 'অভ্যন্তরীণ পরিদর্শন' },
      { en: 'Parts replacement', bn: 'পার্টস প্রতিস্থাপন' },
      { en: 'Precision refitting', bn: 'নিখুঁত ফিটিং' },
    ],
  },
  {
    id: 'engine-mounting',
    name: { en: 'Engine Mounting', bn: 'ইঞ্জিন মাউন্টিং' },
    description: {
      en: 'Replace worn engine mounts to reduce vibration and improve comfort.',
      bn: 'কম্পন কমাতে ও আরাম বাড়াতে ক্ষয়প্রাপ্ত ইঞ্জিন মাউন্ট প্রতিস্থাপন।',
    },
    icon: Wrench,
    basePrice: 2000,
    duration: { en: '2-3 hours', bn: '২-৩ ঘণ্টা' },
    category: 'repair',
    features: [
      { en: 'Mount inspection', bn: 'মাউন্ট পরিদর্শন' },
      { en: 'Quality parts', bn: 'মানসম্পন্ন পার্টস' },
      { en: 'Vibration test', bn: 'কম্পন টেস্ট' },
      { en: 'Alignment check', bn: 'অ্যালাইনমেন্ট চেক' },
    ],
  },
  {
    id: 'brake-booster',
    name: { en: 'Brake Booster Replace', bn: 'ব্রেক বুস্টার প্রতিস্থাপন' },
    description: {
      en: 'Complete brake booster replacement for enhanced braking assistance.',
      bn: 'ব্রেক সহায়তার জন্য সম্পূর্ণ ব্রেক বুস্টার প্রতিস্থাপন।',
    },
    icon: Shield,
    basePrice: 8000,
    duration: { en: '2-3 hours', bn: '২-৩ ঘণ্টা' },
    category: 'repair',
    features: [
      { en: 'Booster replacement', bn: 'বুস্টার প্রতিস্থাপন' },
      { en: 'Vacuum test', bn: 'ভ্যাকুয়াম টেস্ট' },
      { en: 'System bleeding', bn: 'সিস্টেম ব্লিডিং' },
      { en: 'Performance test', bn: 'কর্মক্ষমতা টেস্ট' },
    ],
  },
  {
    id: 'suspension-front',
    name: { en: 'Suspension (Front)', bn: 'সাসপেনশন (সামনে)' },
    description: {
      en: 'Front suspension repair including shocks, struts, and bushings.',
      bn: 'শক, স্ট্রাট ও বুশিং সহ সামনের সাসপেনশন মেরামত।',
    },
    icon: Car,
    basePrice: 4500,
    duration: { en: '3-4 hours', bn: '৩-৪ ঘণ্টা' },
    category: 'repair',
    features: [
      { en: 'Shock replacement', bn: 'শক প্রতিস্থাপন' },
      { en: 'Strut service', bn: 'স্ট্রাট সার্ভিস' },
      { en: 'Bushing check', bn: 'বুশিং চেক' },
      { en: 'Wheel alignment', bn: 'হুইল অ্যালাইনমেন্ট' },
    ],
  },
  {
    id: 'suspension-full',
    name: { en: 'Suspension (Front & Rear)', bn: 'সাসপেনশন (সামনে ও পেছনে)' },
    description: {
      en: 'Complete suspension overhaul for all four corners of your vehicle.',
      bn: 'আপনার গাড়ির চারটি চাকার জন্য সম্পূর্ণ সাসপেনশন ওভারহল।',
    },
    icon: Car,
    basePrice: 6000,
    duration: { en: '5-6 hours', bn: '৫-৬ ঘণ্টা' },
    category: 'repair',
    popular: true,
    features: [
      { en: 'Full suspension work', bn: 'সম্পূর্ণ সাসপেনশন কাজ' },
      { en: 'All corners serviced', bn: 'সব কোণে সার্ভিস' },
      { en: 'Premium parts', bn: 'প্রিমিয়াম পার্টস' },
      { en: 'Wheel alignment', bn: 'হুইল অ্যালাইনমেন্ট' },
    ],
  },
  {
    id: 'full-polish-normal',
    name: { en: 'Full Car Polish (Normal)', bn: 'ফুল কার পলিশ (সাধারণ)' },
    description: {
      en: 'Complete car polishing to restore shine and remove minor scratches.',
      bn: 'উজ্জ্বলতা ফিরিয়ে আনতে ও ছোট আঁচড় দূর করতে সম্পূর্ণ কার পলিশ।',
    },
    icon: Sparkles,
    basePrice: 4000,
    duration: { en: '4-5 hours', bn: '৪-৫ ঘণ্টা' },
    category: 'detailing',
    features: [
      { en: 'Machine polish', bn: 'মেশিন পলিশ' },
      { en: 'Scratch removal', bn: 'আঁচড় দূরকরণ' },
      { en: 'Wax coating', bn: 'ওয়াক্স কোটিং' },
      { en: 'UV protection', bn: 'ইউভি সুরক্ষা' },
    ],
  },
  {
    id: 'full-polish-premium',
    name: { en: 'Full Car Polish (High Quality)', bn: 'ফুল কার পলিশ (উচ্চ মানের)' },
    description: {
      en: 'Premium multi-stage polishing with ceramic protection for showroom finish.',
      bn: 'শোরুম ফিনিশের জন্য সিরামিক সুরক্ষা সহ প্রিমিয়াম বহু-ধাপ পলিশ।',
    },
    icon: Sparkles,
    basePrice: 6000,
    duration: { en: '6-8 hours', bn: '৬-৮ ঘণ্টা' },
    category: 'detailing',
    popular: true,
    features: [
      { en: 'Multi-stage polish', bn: 'বহু-ধাপ পলিশ' },
      { en: 'Paint correction', bn: 'পেইন্ট কারেকশন' },
      { en: 'Ceramic sealant', bn: 'সিরামিক সিল্যান্ট' },
      { en: 'Finish inspection', bn: 'ফিনিশ পরিদর্শন' },
    ],
  },
  {
    id: 'paint-white-silver',
    name: { en: '1 Part Color (White & Silver)', bn: '১ পার্ট কালার (সাদা ও সিলভার)' },
    description: {
      en: 'Professional single panel paint for white or silver color.',
      bn: 'সাদা বা সিলভার রঙে একটি প্যানেলের পেশাদার পেইন্ট।',
    },
    icon: Paintbrush,
    basePrice: 5000,
    duration: { en: '1-2 days', bn: '১-২ দিন' },
    category: 'specialty',
    features: [
      { en: 'Color matching', bn: 'রঙ মেলানো' },
      { en: 'Premium paint', bn: 'প্রিমিয়াম পেইন্ট' },
      { en: 'Clear coat', bn: 'ক্লিয়ার কোট' },
      { en: 'Buffing finish', bn: 'বাফিং ফিনিশ' },
    ],
  },
  {
    id: 'paint-other-color',
    name: { en: '1 Part Color (Any Other Color)', bn: '১ পার্ট কালার (অন্য যেকোনো রঙ)' },
    description: {
      en: 'Professional single panel paint for any color including metallic.',
      bn: 'মেটালিক সহ যেকোনো রঙে একটি প্যানেলের পেশাদার পেইন্ট।',
    },
    icon: Paintbrush,
    basePrice: 7000,
    duration: { en: '1-2 days', bn: '১-২ দিন' },
    category: 'specialty',
    features: [
      { en: 'Color matching', bn: 'রঙ মেলানো' },
      { en: 'Metallic options', bn: 'মেটালিক অপশন' },
      { en: 'Premium finish', bn: 'প্রিমিয়াম ফিনিশ' },
      { en: 'Contact us for current terms.', bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।' },
    ],
  },
  {
    id: 'full-body-white-silver',
    name: { en: 'Full Body Color (White/Silver)', bn: 'ফুল বডি কালার (সাদা/সিলভার)' },
    description: {
      en: 'Complete full body repaint in white or silver without denting work.',
      bn: 'ডেন্টিং কাজ ছাড়াই সাদা বা সিলভার রঙে সম্পূর্ণ বডি রিপেইন্ট।',
    },
    icon: Paintbrush,
    basePrice: 60000,
    duration: { en: '5-7 days', bn: '৫-৭ দিন' },
    category: 'specialty',
    popular: true,
    features: [
      { en: 'Full body prep', bn: 'সম্পূর্ণ বডি প্রস্তুতি' },
      { en: 'Premium paint', bn: 'প্রিমিয়াম পেইন্ট' },
      { en: 'Multiple clear coats', bn: 'একাধিক ক্লিয়ার কোট' },
      { en: 'Professional finish', bn: 'পেশাদার ফিনিশ' },
    ],
  },
  {
    id: 'full-body-other',
    name: { en: 'Full Body Color (Any Other Color)', bn: 'ফুল বডি কালার (অন্য যেকোনো রঙ)' },
    description: {
      en: 'Complete full body repaint in any color without denting work.',
      bn: 'ডেন্টিং কাজ ছাড়াই যেকোনো রঙে সম্পূর্ণ বডি রিপেইন্ট।',
    },
    icon: Paintbrush,
    basePrice: 80000,
    duration: { en: '7-10 days', bn: '৭-১০ দিন' },
    category: 'specialty',
    features: [
      { en: 'Color customization', bn: 'রঙ কাস্টমাইজেশন' },
      { en: 'Metallic & pearl', bn: 'মেটালিক ও পার্ল' },
      { en: 'Finish inspection', bn: 'ফিনিশ পরিদর্শন' },
      { en: 'Contact us for current terms.', bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।' },
    ],
  },
];

const servicePackages: ServicePackage[] = [
  {
    id: 'basic',
    name: { en: 'Essential Care', bn: 'এসেনশিয়াল কেয়ার' },
    tier: 'basic',
    price: 5500,
    services: ['brake-oil-change', 'wash', 'brake-service'],
    features: [
      { en: 'Brake oil change', bn: 'ব্রেক অয়েল চেঞ্জ' },
      { en: 'Car wash', bn: 'কার ওয়াশ' },
      { en: 'Brake inspection', bn: 'ব্রেক পরিদর্শন' },
      { en: 'Basic inspection', bn: 'প্রাথমিক পরিদর্শন' },
      { en: 'Fluid check', bn: 'ফ্লুইড চেক' },
    ],
  },
  {
    id: 'standard',
    name: { en: 'Complete Care', bn: 'কমপ্লিট কেয়ার' },
    tier: 'standard',
    price: 12000,
    services: ['master-service', 'ac-service', 'full-polish-normal'],
    features: [
      { en: 'Master service', bn: 'মাস্টার সার্ভিস' },
      { en: 'A/C service', bn: 'এসি সার্ভিস' },
      { en: 'Full car polish', bn: 'ফুল কার পলিশ' },
      { en: 'All fluid changes', bn: 'সব ফ্লুইড চেঞ্জ' },
      { en: 'Contact us for current terms.', bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।' },
    ],
    recommended: true,
  },
  {
    id: 'premium',
    name: { en: 'Premium Care', bn: 'প্রিমিয়াম কেয়ার' },
    tier: 'premium',
    price: 22000,
    services: [
      'super-master-service',
      'ac-service',
      'full-polish-premium',
      'battery-service',
      'suspension-front',
    ],
    features: [
      { en: 'Super Master service', bn: 'সুপার মাস্টার সার্ভিস' },
      { en: 'Premium polish', bn: 'প্রিমিয়াম পলিশ' },
      { en: 'A/C service', bn: 'এসি সার্ভিস' },
      { en: 'Battery service', bn: 'ব্যাটারি সার্ভিস' },
      { en: 'Front suspension', bn: 'সামনের সাসপেনশন' },
      { en: 'Contact us for current terms.', bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।' },
    ],
  },
];

const technicians: Technician[] = [
  {
    id: '1',
    name: 'Sanoar Rahman',
    role: { en: 'Engine Expert', bn: 'ইঞ্জিন বিশেষজ্ঞ' },
    image: '/emp/engine.svg',
    experience: 12,
    specialties: [
      { en: 'Engine', bn: 'ইঞ্জিন' },
      { en: 'Diagnostics', bn: 'ডায়াগনস্টিকস' },
      { en: 'Performance Tuning', bn: 'পারফরম্যান্স টিউনিং' },
    ],
  },
  {
    id: '2',
    name: 'Sakib Hasan',
    role: { en: 'Dent Expert', bn: 'ডেন্ট বিশেষজ্ঞ' },
    image: '/emp/sakib.svg',
    experience: 10,
    specialties: [
      { en: 'Dent Removal', bn: 'ডেন্ট রিমুভাল' },
      { en: 'Bodywork', bn: 'বডিওয়ার্ক' },
      { en: 'Paint Correction', bn: 'পেইন্ট কারেকশন' },
    ],
  },
  {
    id: '3',
    name: 'Forhad Hosen',
    role: { en: 'AC Electric Specialist', bn: 'এসি ও বৈদ্যুতিক বিশেষজ্ঞ' },
    image: '/emp/forhad.svg',
    experience: 11,
    specialties: [
      { en: 'AC Systems', bn: 'এসি সিস্টেম' },
      { en: 'Electrical', bn: 'বৈদ্যুতিক' },
      { en: 'Climate Control', bn: 'ক্লাইমেট কন্ট্রোল' },
    ],
  },
  {
    id: '4',
    name: 'Amir Rahman',
    role: { en: 'Senior Technician', bn: 'সিনিয়র টেকনিশিয়ান' },
    image: '/emp/amir.svg',
    experience: 15,
    specialties: [
      { en: 'Quality Assurance', bn: 'গুণমান নিশ্চিতকরণ' },
      { en: 'Diagnostics', bn: 'ডায়াগনস্টিকস' },
      { en: 'Safety Standards', bn: 'নিরাপত্তা মানদণ্ড' },
    ],
  },
];

const faqs: FAQ[] = [
  {
    id: '1',
    question: {
      en: 'How long does a full car detailing take?',
      bn: 'ফুল কার ডিটেইলিং কতক্ষণ সময় নেয়?',
    },
    answer: {
      en: 'Duration depends on the vehicle size and selected service. Contact us for current terms.',
      bn: 'সময় গাড়ির আকার ও নির্বাচিত সেবার উপর নির্ভর করে। বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।',
    },
  },
  {
    id: '2',
    question: {
      en: 'Do you offer pickup and drop-off service?',
      bn: 'পিকআপ ও ড্রপ-অফ সেবা আছে কি?',
    },
    answer: {
      en: 'Contact us for current terms.',
      bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।',
    },
  },
  {
    id: '3',
    question: {
      en: 'What warranty do you provide on repairs?',
      bn: 'মেরামতের ক্ষেত্রে ওয়ারেন্টি কী?',
    },
    answer: {
      en: 'Contact us for current terms.',
      bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।',
    },
  },
  {
    id: '4',
    question: {
      en: 'Can I wait while my car is being serviced?',
      bn: 'সার্ভিসের সময় আমি কি অপেক্ষা করতে পারি?',
    },
    answer: {
      en: 'Contact us for current terms.',
      bn: 'বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।',
    },
  },
  {
    id: '5',
    question: { en: 'How often should I change my oil?', bn: 'কত ঘন ঘন অয়েল চেঞ্জ করা উচিত?' },
    answer: {
      en: "Follow your vehicle manufacturer's recommended schedule. Contact us for current terms.",
      bn: 'আপনার গাড়ির নির্মাতার সুপারিশকৃত সময়সূচি অনুসরণ করুন। বর্তমান শর্তের জন্য আমাদের সাথে যোগাযোগ করুন।',
    },
  },
  {
    id: '6',
    question: {
      en: 'Do you service all car brands?',
      bn: 'সব গাড়ির ব্র্যান্ডের সার্ভিস করেন কি?',
    },
    answer: {
      en: 'Contact us for the makes and models we currently service.',
      bn: 'বর্তমানে যে ব্র্যান্ড ও মডেলের সার্ভিস করা হয় তা জানতে আমাদের সাথে যোগাযোগ করুন।',
    },
  },
];

const timeOptions = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
];

const copy = {
  en: {
    heroBadge: 'Services',
    heroTitleLead: 'Professional Care',
    heroTitleAccent: 'For Your Car',
    heroSubtitle: 'Maintenance, repairs and accessories for vehicles in Rajshahi.',
    bookNow: 'Book Now',
    whatsapp: 'WhatsApp',
    trackTitle: 'Track Your Service',
    trackPlaceholder: 'Enter service ID',
    trackButton: 'Track',
    bookingIdLabel: 'Booking ID',
    currentStatusLabel: 'Current status',
    statusPending: 'Pending confirmation',
    statusReceived: 'Received',
    statusNotFound: 'Not found. Check your booking ID or contact the showroom.',
    servicesTitle: 'Our Services',
    servicesSubtitle: 'Comprehensive care for your vehicle',
    categoryAll: 'All Services',
    categoryMaintenance: 'Maintenance',
    categoryDetailing: 'Detailing',
    categoryRepair: 'Repair',
    categorySpecialty: 'Specialty',
    popular: 'Popular',
    estimatedTotal: 'Estimated Total',
    packageSelected: '1 package selected',
    servicesSelected: (count: number) => `${count} services selected`,
    clearSelection: 'Clear selection',
    packagesTitle: 'Service Packages',
    packagesSubtitle: 'Service bundles with clear base prices',
    mostPopular: 'Most Popular',
    selectPackage: 'Select Package',
    selectService: 'Select service',
    teamTitle: 'Our Team',
    teamSubtitle: 'The specialists who work on your vehicle',
    yearsExperience: 'years experience',
    specialties: 'Specialties',
    faqTitle: 'Frequently Asked Questions',
    faqSearchPlaceholder: 'Search questions...',
    faqNoResults: 'No FAQs match your search. Try a different search.',
    modalTitle: 'Book Your Appointment',
    closeModal: 'Close booking modal',
    stepDate: 'Date & Time',
    stepInfo: 'Your Info',
    stepConfirm: 'Confirm',
    selectDate: 'Select Date',
    selectTime: 'Select Time',
    timeNote: 'Choose a preferred time. Our team will confirm availability with you.',
    requestATime: 'Request a time',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    email: 'Email',
    carModel: 'Car Model',
    additionalNotes: 'Additional Notes',
    enterName: 'Enter your name',
    phonePlaceholder: '+880 1XXX XXXXXX',
    emailPlaceholder: 'email@example.com',
    carModelPlaceholder: 'e.g., Toyota Camry 2023',
    notesPlaceholder: 'Any special notes...',
    bookingSummary: 'Booking Summary',
    dateLabel: 'Date',
    timeLabel: 'Time',
    servicesLabel: 'Services',
    noneSelected: 'None selected',
    totalLabel: 'Total',
    customerInfoLabel: 'Customer Info',
    backButton: 'Back',
    confirmBooking: 'Confirm Booking',
    nextButton: 'Next',
    bookingNotice: (id: string) => `Booking ${id} received. We will call you to confirm.`,
    dismiss: 'Dismiss',
  },
  bn: {
    heroBadge: 'সেবাসমূহ',
    heroTitleLead: 'পেশাদার পরিচর্যা',
    heroTitleAccent: 'আপনার গাড়ির জন্য',
    heroSubtitle: 'রাজশাহীর যানবাহনের জন্য রক্ষণাবেক্ষণ, মেরামত ও এক্সেসরিজ।',
    bookNow: 'এখনই বুক করুন',
    whatsapp: 'হোয়াটসঅ্যাপ',
    trackTitle: 'আপনার সেবার অবস্থা',
    trackPlaceholder: 'সেবা আইডি দিন',
    trackButton: 'খুঁজুন',
    bookingIdLabel: 'বুকিং আইডি',
    currentStatusLabel: 'বর্তমান অবস্থা',
    statusPending: 'নিশ্চিতকরণ অপেক্ষায়',
    statusReceived: 'প্রাপ্ত',
    statusNotFound: 'পাওয়া যায়নি। বুকিং আইডি যাচাই করুন বা শোরুমে যোগাযোগ করুন।',
    servicesTitle: 'আমাদের সেবাসমূহ',
    servicesSubtitle: 'আপনার গাড়ির জন্য সম্পূর্ণ পরিচর্যা',
    categoryAll: 'সব সেবা',
    categoryMaintenance: 'রক্ষণাবেক্ষণ',
    categoryDetailing: 'ডিটেইলিং',
    categoryRepair: 'মেরামত',
    categorySpecialty: 'বিশেষায়িত',
    popular: 'জনপ্রিয়',
    estimatedTotal: 'আনুমানিক মোট',
    packageSelected: '১ টি প্যাকেজ নির্বাচিত',
    servicesSelected: (count: number) => `${count} টি সেবা নির্বাচিত`,
    clearSelection: 'নির্বাচন বাতিল',
    packagesTitle: 'সেবা প্যাকেজ',
    packagesSubtitle: 'স্পষ্ট মূল্য সহ সেবা প্যাকেজ',
    mostPopular: 'সবচেয়ে জনপ্রিয়',
    selectPackage: 'প্যাকেজ নির্বাচন করুন',
    selectService: 'সেবা নির্বাচন করুন',
    teamTitle: 'আমাদের দল',
    teamSubtitle: 'আপনার গাড়িতে কাজ করা বিশেষজ্ঞরা',
    yearsExperience: 'বছরের অভিজ্ঞতা',
    specialties: 'বিশেষত্ব',
    faqTitle: 'সাধারণ জিজ্ঞাসা',
    faqSearchPlaceholder: 'প্রশ্ন অনুসন্ধান করুন...',
    faqNoResults: 'আপনার অনুসন্ধানের সাথে মিলে এমন প্রশ্ন নেই। অন্য শব্দ চেষ্টা করুন।',
    modalTitle: 'অ্যাপয়েন্টমেন্ট বুক করুন',
    closeModal: 'বুকিং মোডাল বন্ধ করুন',
    stepDate: 'তারিখ ও সময়',
    stepInfo: 'আপনার তথ্য',
    stepConfirm: 'নিশ্চিত করুন',
    selectDate: 'তারিখ নির্বাচন করুন',
    selectTime: 'সময় নির্বাচন করুন',
    timeNote: 'পছন্দের সময় বেছে নিন। আমাদের দল আপনার সাথে সময় নিশ্চিত করবে।',
    requestATime: 'সময় চান',
    fullName: 'পূর্ণ নাম',
    phoneNumber: 'ফোন নম্বর',
    email: 'ইমেইল',
    carModel: 'গাড়ির মডেল',
    additionalNotes: 'অতিরিক্ত তথ্য',
    enterName: 'আপনার নাম দিন',
    phonePlaceholder: '+৮৮০ ১XXX XXXXXX',
    emailPlaceholder: 'email@example.com',
    carModelPlaceholder: 'যেমন, Toyota Camry 2023',
    notesPlaceholder: 'কোনো বিশেষ তথ্য...',
    bookingSummary: 'বুকিং সারসংক্ষেপ',
    dateLabel: 'তারিখ',
    timeLabel: 'সময়',
    servicesLabel: 'সেবাসমূহ',
    noneSelected: 'কিছু নির্বাচিত নেই',
    totalLabel: 'মোট',
    customerInfoLabel: 'গ্রাহকের তথ্য',
    backButton: 'পেছনে',
    confirmBooking: 'বুকিং নিশ্চিত করুন',
    nextButton: 'পরবর্তী',
    bookingNotice: (id: string) => `বুকিং ${id} পেয়েছি। নিশ্চিত করতে আমরা আপনাকে কল করব।`,
    dismiss: 'বাতিল',
  },
};

const ServicesPage = () => {
  const { language, t } = useLanguage();
  const c = copy[language];

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [faqSearch, setFaqSearch] = useState('');
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    carModel: '',
    notes: '',
  });
  const [serviceStatusId, setServiceStatusId] = useState('');
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus | null>(null);

  useEffect(() => {
    if (!showBookingModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowBookingModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [showBookingModal]);

  const categories = [
    { id: 'all', name: c.categoryAll },
    { id: 'maintenance', name: c.categoryMaintenance },
    { id: 'detailing', name: c.categoryDetailing },
    { id: 'repair', name: c.categoryRepair },
    { id: 'specialty', name: c.categorySpecialty },
  ];

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return services;
    return services.filter((service) => service.category === selectedCategory);
  }, [selectedCategory]);

  const filteredFaqs = useMemo(() => {
    const search = faqSearch.trim().toLowerCase();
    if (!search) return faqs;
    return faqs.filter(
      (faq) =>
        tx(faq.question, language).toLowerCase().includes(search) ||
        tx(faq.answer, language).toLowerCase().includes(search)
    );
  }, [faqSearch, language]);

  const totalPrice = useMemo(() => {
    if (selectedPackage) {
      return servicePackages.find((item) => item.id === selectedPackage)?.price ?? 0;
    }
    return selectedServices.reduce((total, serviceId) => {
      return total + (services.find((service) => service.id === serviceId)?.basePrice ?? 0);
    }, 0);
  }, [selectedServices, selectedPackage]);

  const calendarDates = useMemo(() => {
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      return date;
    });
  }, []);

  const toggleService = (serviceId: string) => {
    setSelectedPackage(null);
    setSelectedServices((previous) =>
      previous.includes(serviceId)
        ? previous.filter((id) => id !== serviceId)
        : [...previous, serviceId]
    );
  };

  const selectPackage = (packageId: string) => {
    setSelectedServices([]);
    setSelectedPackage((previous) => (previous === packageId ? null : packageId));
  };

  const checkServiceStatus = () => {
    const id = serviceStatusId.trim();
    if (!id) {
      setServiceStatus({ id: '', status: c.statusNotFound, found: false });
      return;
    }
    try {
      const raw = localStorage.getItem('autospark-service-bookings');
      const bookings = raw ? (JSON.parse(raw) as StoredBooking[]) : [];
      const found = bookings.find((booking) => booking.id === id);
      const statusLabels: Record<string, string> = {
        pending: c.statusPending,
        received: c.statusReceived,
      };
      setServiceStatus({
        id,
        status: found
          ? (statusLabels[found.status ?? ''] ?? found.status ?? c.statusReceived)
          : c.statusNotFound,
        found: Boolean(found),
      });
    } catch {
      setServiceStatus({ id, status: c.statusNotFound, found: false });
    }
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });

  const confirmBooking = () => {
    const bookingId = `AS-${Date.now().toString(36).toUpperCase()}`;
    try {
      const raw = localStorage.getItem('autospark-service-bookings');
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.push({
        id: bookingId,
        status: 'pending',
        date: selectedDate.toISOString(),
        time: selectedTime,
        package: selectedPackage,
        services: selectedServices,
        customer: customerInfo,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('autospark-service-bookings', JSON.stringify(list));
    } catch {
      setBookingNotice(c.bookingNotice(bookingId));
    }
    setBookingNotice(c.bookingNotice(bookingId));
    setShowBookingModal(false);
    setBookingStep(1);
  };

  const selectedSummary = selectedPackage
    ? servicePackages.find((item) => item.id === selectedPackage)?.name
      ? tx(servicePackages.find((item) => item.id === selectedPackage)!.name, language)
      : c.noneSelected
    : selectedServices
        .map((id) => tx(services.find((service) => service.id === id)!.name, language))
        .join(', ') || c.noneSelected;

  return (
    <div
      className={`min-h-screen bg-background pt-16 text-foreground sm:pt-20 ${language === 'bn' ? 'font-bengali' : ''}`}
    >
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-background via-primary/5 to-background">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-[12%] top-[8%] h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-[10%] right-[12%] h-72 w-72 rounded-full bg-muted blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 py-20 text-center md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-sm font-medium text-primary">
              <Sparkles size={16} />
              {c.heroBadge}
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">
              {c.heroTitleLead}
              <span className="mt-2 block text-primary">{c.heroTitleAccent}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground md:text-xl">
              {c.heroSubtitle}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setShowBookingModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
              >
                <Calendar size={20} />
                {c.bookNow}
              </motion.button>
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href="https://wa.me/8801760401605"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-8 py-4 font-semibold text-foreground transition-colors hover:border-primary/50"
              >
                <MessageCircle size={20} />
                {c.whatsapp}
              </motion.a>
            </div>
            <div aria-hidden className="mt-12 flex justify-center gap-6 text-primary/60">
              <Wrench size={28} />
              <Car size={28} />
              <Droplet size={28} />
              <Cog size={28} />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-border bg-card/40 py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-6 text-center text-2xl font-bold">{c.trackTitle}</h2>
            <div className="flex gap-4">
              <input
                type="text"
                value={serviceStatusId}
                onChange={(event) => setServiceStatusId(event.target.value)}
                placeholder={c.trackPlaceholder}
                aria-label={c.trackPlaceholder}
                className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={checkServiceStatus}
                className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {c.trackButton}
              </button>
            </div>
            {serviceStatus && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-2xl border border-border bg-card p-6"
              >
                <p className="text-sm text-muted-foreground">
                  {c.bookingIdLabel}:{' '}
                  <strong className="text-foreground">{serviceStatus.id || '—'}</strong>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {c.currentStatusLabel}:{' '}
                  <strong
                    className={
                      serviceStatus.found
                        ? 'text-[color:var(--color-success-500)]'
                        : 'text-[color:var(--color-error-500)]'
                    }
                  >
                    {serviceStatus.status}
                  </strong>
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 text-center"
          >
            <h2 className="text-4xl font-bold">{c.servicesTitle}</h2>
            <p className="mt-3 text-xl text-muted-foreground">{c.servicesSubtitle}</p>
          </motion.div>

          <div className="mb-12 flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={`rounded-full px-6 py-3 font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {filteredServices.map((service, index) => {
                const IconComponent = service.icon;
                const selected = selectedServices.includes(service.id);
                return (
                  <motion.div
                    key={service.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.25, delay: index * 0.03 }}
                    whileHover={{ y: -6 }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected}
                    aria-label={`${c.selectService}: ${tx(service.name, language)}`}
                    onClick={() => toggleService(service.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        toggleService(service.id);
                      }
                    }}
                    className={`relative cursor-pointer rounded-2xl border bg-card p-6 transition-colors ${
                      selected
                        ? 'border-primary ring-2 ring-primary/40'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    {service.popular && (
                      <span className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                        {c.popular}
                      </span>
                    )}
                    {selected && (
                      <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check size={16} />
                      </span>
                    )}
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-primary">
                      <IconComponent size={32} />
                    </div>
                    <h3 className="text-xl font-bold">{tx(service.name, language)}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {tx(service.description, language)}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {service.features.slice(0, 2).map((feature, featureIndex) => (
                        <span
                          key={featureIndex}
                          className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground"
                        >
                          {tx(feature, language)}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-2xl font-bold">
                        {service.basePrice}{' '}
                        <span className="text-sm font-normal text-muted-foreground">
                          {t('common.bdt')}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Timer size={14} />
                        {tx(service.duration, language)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 text-center"
          >
            <h2 className="text-4xl font-bold">{c.packagesTitle}</h2>
            <p className="mt-3 text-xl text-muted-foreground">{c.packagesSubtitle}</p>
          </motion.div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
            {servicePackages.map((pkg, index) => {
              const selected = selectedPackage === pkg.id;
              return (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -6 }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  onClick={() => selectPackage(pkg.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectPackage(pkg.id);
                    }
                  }}
                  className={`relative cursor-pointer overflow-hidden rounded-3xl border bg-card p-8 transition-colors ${
                    selected
                      ? 'border-primary ring-2 ring-primary/40'
                      : 'border-border hover:border-primary/40'
                  } ${pkg.recommended ? 'border-primary' : ''}`}
                >
                  {pkg.recommended && (
                    <span className="absolute inset-x-0 top-0 bg-primary py-2 text-center text-sm font-bold text-primary-foreground">
                      {c.mostPopular}
                    </span>
                  )}
                  {selected && (
                    <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-success-500)] text-primary-foreground">
                      <Check size={16} />
                    </span>
                  )}
                  <h3 className={`text-2xl font-bold ${pkg.recommended ? 'mt-6' : ''}`}>
                    {tx(pkg.name, language)}
                  </h3>
                  <p className="mt-4 text-4xl font-bold">
                    {pkg.price}{' '}
                    <span className="text-lg font-normal text-muted-foreground">
                      {t('common.bdt')}
                    </span>
                  </p>
                  <ul className="mt-6 space-y-3">
                    {pkg.features.map((feature, featureIndex) => (
                      <li
                        key={featureIndex}
                        className="flex items-start gap-3 text-sm text-muted-foreground"
                      >
                        <CheckCircle
                          className="mt-0.5 shrink-0 text-[color:var(--color-success-500)]"
                          size={18}
                        />
                        {tx(feature, language)}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      selectPackage(pkg.id);
                    }}
                    className="mt-8 w-full rounded-xl bg-primary py-4 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {c.selectPackage}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {(selectedServices.length > 0 || selectedPackage) && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur"
        >
          <div className="container mx-auto px-4 pb-[max(env(safe-area-inset-bottom,0px),1rem)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-sm text-muted-foreground">{c.estimatedTotal}</span>
                <div className="text-2xl font-bold">
                  {totalPrice} <span className="text-lg font-normal">{t('common.bdt')}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {selectedPackage
                    ? c.packageSelected
                    : c.servicesSelected(selectedServices.length)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedServices([]);
                    setSelectedPackage(null);
                  }}
                  aria-label={c.clearSelection}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X size={20} />
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => setShowBookingModal(true)}
                  className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground sm:px-8"
                >
                  {c.bookNow}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 text-center"
          >
            <h2 className="text-4xl font-bold">{c.teamTitle}</h2>
            <p className="mt-3 text-xl text-muted-foreground">{c.teamSubtitle}</p>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {technicians.map((technician, index) => (
              <motion.div
                key={technician.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="relative h-64 bg-muted">
                  <img
                    src={technician.image}
                    alt={technician.name}
                    loading="lazy"
                    width={400}
                    height={256}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent"
                  />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-primary-foreground">{technician.name}</h3>
                    <p className="text-sm text-primary-foreground/80">
                      {tx(technician.role, language)}
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-sm text-muted-foreground">
                    {technician.experience} {c.yearsExperience}
                  </p>
                  <p className="mt-4 text-sm font-semibold">{c.specialties}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {technician.specialties.map((specialty, specialtyIndex) => (
                      <span
                        key={specialtyIndex}
                        className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground"
                      >
                        {tx(specialty, language)}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted/20 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 text-center"
          >
            <h2 className="text-4xl font-bold">{c.faqTitle}</h2>
          </motion.div>

          <div className="mx-auto max-w-3xl">
            <div className="relative mb-8">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={20}
              />
              <input
                type="text"
                value={faqSearch}
                onChange={(event) => setFaqSearch(event.target.value)}
                placeholder={c.faqSearchPlaceholder}
                aria-label={c.faqSearchPlaceholder}
                className="w-full rounded-xl border border-border bg-background py-4 pl-12 pr-4 text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-4">
              {filteredFaqs.length === 0 && (
                <p className="py-8 text-center text-muted-foreground">{c.faqNoResults}</p>
              )}
              {filteredFaqs.map((faq) => (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-xl border border-border bg-card"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                    className="flex w-full items-center justify-between p-6 text-left font-semibold"
                  >
                    <span>{tx(faq.question, language)}</span>
                    {expandedFaq === faq.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  <AnimatePresence>
                    {expandedFaq === faq.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-6 text-muted-foreground">
                          {tx(faq.answer, language)}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBookingModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-modal-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card text-card-foreground"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-6">
                <h2 id="booking-modal-title" className="text-2xl font-bold">
                  {c.modalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  aria-label={c.closeModal}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="border-b border-border px-6 py-4">
                <div className="flex items-center justify-between">
                  {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          bookingStep >= step
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {bookingStep > step ? <Check size={20} /> : step}
                      </div>
                      {step < 3 && (
                        <div
                          className={`mx-2 h-1 w-16 md:w-32 ${bookingStep > step ? 'bg-primary' : 'bg-muted'}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-sm text-muted-foreground">
                  <span>{c.stepDate}</span>
                  <span>{c.stepInfo}</span>
                  <span>{c.stepConfirm}</span>
                </div>
              </div>

              <div className="p-6">
                {bookingStep === 1 && (
                  <div>
                    <h3 className="mb-4 text-lg font-semibold">{c.selectDate}</h3>
                    <div className="mb-6 flex gap-3 overflow-x-auto pb-4">
                      {calendarDates.map((date, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setSelectedDate(date)}
                          className={`w-20 shrink-0 rounded-xl p-3 text-center transition-colors ${
                            selectedDate.toDateString() === date.toDateString()
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-foreground hover:bg-muted/70'
                          }`}
                        >
                          <span className="block text-xs opacity-75">
                            {date.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                              weekday: 'short',
                            })}
                          </span>
                          <span className="block text-xl font-bold">{date.getDate()}</span>
                          <span className="block text-xs opacity-75">
                            {date.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                              month: 'short',
                            })}
                          </span>
                        </button>
                      ))}
                    </div>

                    <h3 className="mb-2 text-lg font-semibold">{c.selectTime}</h3>
                    <p className="mb-4 text-sm text-muted-foreground">{c.timeNote}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {timeOptions.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`rounded-xl border px-2 py-3 text-center transition-colors ${
                            selectedTime === time
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:border-primary/40'
                          }`}
                        >
                          <span className="block font-semibold">{time}</span>
                          <span
                            className={`block text-xs ${selectedTime === time ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}
                          >
                            {c.requestATime}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {bookingStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        {c.fullName}
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        value={customerInfo.name}
                        onChange={(event) =>
                          setCustomerInfo({ ...customerInfo, name: event.target.value })
                        }
                        placeholder={c.enterName}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        {c.phoneNumber}
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(event) =>
                          setCustomerInfo({ ...customerInfo, phone: event.target.value })
                        }
                        placeholder={c.phonePlaceholder}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        {c.email}
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(event) =>
                          setCustomerInfo({ ...customerInfo, email: event.target.value })
                        }
                        placeholder={c.emailPlaceholder}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-model"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        {c.carModel}
                      </label>
                      <input
                        id="booking-model"
                        type="text"
                        value={customerInfo.carModel}
                        onChange={(event) =>
                          setCustomerInfo({ ...customerInfo, carModel: event.target.value })
                        }
                        placeholder={c.carModelPlaceholder}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-notes"
                        className="mb-2 block text-sm font-medium text-foreground"
                      >
                        {c.additionalNotes}
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={3}
                        value={customerInfo.notes}
                        onChange={(event) =>
                          setCustomerInfo({ ...customerInfo, notes: event.target.value })
                        }
                        placeholder={c.notesPlaceholder}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>
                )}

                {bookingStep === 3 && (
                  <div className="space-y-6">
                    <div className="rounded-xl border border-border bg-muted/40 p-6">
                      <h3 className="mb-4 text-lg font-semibold">{c.bookingSummary}</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{c.dateLabel}</span>
                          <span>{formatDate(selectedDate)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{c.timeLabel}</span>
                          <span>{selectedTime}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{c.servicesLabel}</span>
                          <span className="text-right">{selectedSummary}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-border pt-3">
                          <span className="font-semibold">{c.totalLabel}</span>
                          <span className="text-lg font-bold">
                            {totalPrice} {t('common.bdt')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/40 p-6">
                      <h3 className="mb-4 text-lg font-semibold">{c.customerInfoLabel}</h3>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p>{customerInfo.name}</p>
                        <p>{customerInfo.phone}</p>
                        <p>{customerInfo.email}</p>
                        <p>{customerInfo.carModel}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 flex gap-4 border-t border-border bg-card p-6">
                {bookingStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setBookingStep(bookingStep - 1)}
                    className="flex-1 rounded-xl bg-muted py-4 font-semibold text-foreground transition-colors hover:bg-muted/70"
                  >
                    {c.backButton}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (bookingStep < 3) {
                      setBookingStep(bookingStep + 1);
                    } else {
                      confirmBooking();
                    }
                  }}
                  disabled={
                    (bookingStep === 1 && !selectedTime) ||
                    (bookingStep === 2 && (!customerInfo.name.trim() || !customerInfo.phone.trim()))
                  }
                  className={`flex-1 rounded-xl py-4 font-semibold transition-colors ${
                    (bookingStep === 1 && !selectedTime) ||
                    (bookingStep === 2 && (!customerInfo.name.trim() || !customerInfo.phone.trim()))
                      ? 'cursor-not-allowed bg-muted text-muted-foreground'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {bookingStep === 3 ? c.confirmBooking : c.nextButton}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {bookingNotice && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-xl"
        >
          <span>{bookingNotice}</span>
          <button
            type="button"
            onClick={() => setBookingNotice(null)}
            className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-primary hover:bg-muted"
          >
            {c.dismiss}
          </button>
        </div>
      )}

      {(selectedServices.length > 0 || selectedPackage) && <div className="h-32 sm:h-36" />}
    </div>
  );
};

export { ServicesPage };
export default ServicesPage;

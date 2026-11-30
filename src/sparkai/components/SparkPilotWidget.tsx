import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Send,
  X,
  Maximize2,
  MessageCircle,
  RotateCcw,
  ChevronDown,
  Square,
  Car,
  Wrench,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Language } from '../../types';
import { respond, isAbortError } from '../services/ai';
import { vehiclePriceLabel } from '../data/demo';
import { useVisualViewport } from '../hooks/useVisualViewport';
import { SPARKPILOT_CONFIG, buildWhatsAppUrl } from '../config';
import { SparkMark } from './Logo';
import { useFocusTrap, RevealText, useDark } from './ui';
import { SPARKPILOT_OPEN_EVENT } from './openSparkPilot';
import type { ChatMessage, CustomerPreferences } from '../types';

const EN = {
  greeting:
    "Hi, I'm SparkPilot. I answer questions about listed vehicles and services using available information. What would you like to know?",
  newConversation: 'New conversation',
  navNew: 'New conversation',
  navExplore: 'Explore vehicles',
  navCompare: 'Compare cars',
  navPreorder: 'Japan pre-order',
  navBudget: 'Financing assistance',
  navService: 'Service center',
  navExpert: 'Contact an expert',
  intentExplore: 'Show me Japanese cars under 30 lakh.',
  intentCompare: 'Compare the Axio Hybrid vs Honda Vezel for me.',
  intentBudget: 'Help me estimate my budget around 25 lakh.',
  intentPreorder: 'I want to pre-order a car from Japan.',
  intentService: 'I need a hybrid battery health check / service.',
  intentExpert: 'I would like to talk to an AutoSpark expert.',
  intentDefault: 'I need a family car within my budget.',
  errorApp: 'Something went wrong reaching SparkPilot. Please retry. Nothing was submitted.',
  errorWidget: 'Sorry, SparkPilot failed to respond. Please retry; nothing was submitted.',
  noMatches: 'No matches. Widen the budget or clear filters.',
  preferences: 'Your preferences (this chat)',
  hybrid: 'Hybrid',
  lakh: 'lakh',
  tabDiscover: 'Discover',
  tabCompare: 'Compare',
  tabBudget: 'Budget',
  tabExpert: 'Expert',
  budgetLabel: 'Max budget (lakh)',
  any: 'Any',
  make: 'Make',
  all: 'All',
  hybridOnly: 'Hybrid only',
  expertPanelOpened: (model: string) => `Expert panel opened for ${model}.`,
  leadSubmitted: (reference: string) => `Lead ${reference} submitted.`,
  history: 'History (session only)',
  deleteConversation: (title: string) => `Delete ${title}`,
  toggleTheme: 'Toggle theme',
  light: 'Light',
  dark: 'Dark',
  sectionsNav: 'SparkPilot sections',
  panelTabs: 'Panel tabs',
  discoveryPanel: 'Discovery panel',
  typing: 'SparkPilot is typing',
  conversation: 'Conversation',
  backToAutoSpark: 'Back to AutoSpark',
  openMenu: 'Open menu',
  sparkPilotMenu: 'SparkPilot menu',
  closeMenu: 'Close menu',
  sparkPilotNav: 'SparkPilot navigation',
  openDiscoveryTools: 'Open discovery tools',
  connectingStatus: 'Connecting to AI service…',
  onlineStatus: 'Sales & service assistant · responds as quickly as the connected service allows',
  messagesAria: 'Conversation messages',
  suggestedVehicles: 'Suggested vehicles',
  copied: 'Copied',
  copyResponse: 'Copy response',
  retry: 'Retry',
  jumpLatest: 'Jump to latest messages',
  latest: 'Latest',
  quickReplies: 'Quick replies',
  quick1: 'Family car under 25 lakh',
  quick2: 'Hybrid SUV options',
  quick3: 'Car service pricing',
  quick4: 'Japan pre-order',
  quick5: 'Talk to expert',
  widgetQuick1: 'Find my ideal car',
  widgetQuick2: 'Car services & pricing',
  widgetQuick3: 'Talk to expert',
  inputLabel: 'Message SparkPilot (Enter to send, Shift+Enter for new line)',
  appPlaceholder: 'Ask in English or Bangla, for example: Family hybrid under 25 lakh...',
  widgetPlaceholder: 'Ask SparkPilot',
  stopResponse: 'Stop response',
  sendMessage: 'Send message',
  disclaimer:
    'SparkPilot sales and service assistant. Prices and availability are confirmed by an AutoSpark expert before booking.',
  discoveryTools: 'Discovery tools',
  askSparkPilot: 'Ask SparkPilot',
  serviceSubtitle: 'Sales & service assistant',
  newMessage: 'New message',
  assistantDialog: 'SparkPilot assistant',
  headerStatus: 'Connected · answers using available information',
  openFullPage: 'Open full SparkPilot page',
  closeSparkPilot: 'Close SparkPilot',
  tellMore: (model: string, variant: string) => `Tell me more about the ${model} ${variant}.`,
  ready: 'Ready',
  preorder: 'Pre-order',
  verify: 'verify with expert',
  fullPageLink: 'Open full SparkPilot →',
  whatsAppGreeting: 'Hello AutoSpark! I need help with a product.',
  welcomeHi: 'Hi, I’m',
  welcomeRole: 'AutoSpark sales & service assistant.',
  welcomeCopy:
    'I answer questions about listed vehicles and services using available information. What would you like to know?',
  domainSales: 'Car sales',
  domainServices: 'Car services',
  domainSalesDetail: 'Vehicles & prices · Japan pre-order · Financing',
  domainServicesDetail: 'Maintenance · A/C · Repair · Detailing & prices',
  knowledgeDomains: 'Knowledge domains',
  welcomeAria: 'SparkPilot welcome',
  salesPrompt: "I'd like to explore AutoSpark car sales options.",
  servicesPrompt: 'I have a question about car services.',
  preorderSteps: ['Vehicle', 'Budget & year', 'Timeline', 'Review'],
  preorderHeading: (step: number) => `Japan pre-order · step ${step + 1} of 4`,
  desiredVehicle: 'Desired vehicle',
  vehicleExample: 'e.g. Toyota Axio Hybrid',
  budgetLakh: 'Budget in lakh',
  budgetPlaceholder: 'Budget (lakh)',
  modelYear: 'Model year',
  year: 'Year',
  timeline: 'Timeline',
  immediately: 'Immediately',
  withinMonth: 'Within 1 month',
  months1to3: '1–3 months',
  flexible: 'Flexible',
  request: 'Request:',
  requestNote: 'Submitting creates a request, not a confirmed booking or auction win.',
  continue: 'Continue',
  sendRequest: 'Send request',
  preorderPrompt: (vehicle: string, year: string, budget: string, timeline: string) =>
    `Japan pre-order request: ${vehicle}, year ${year}, budget ${budget} lakh, timeline ${timeline}.`,
  expertReviewPrompt: (plan: string) => `Please have an expert review this plan: ${plan}.`,
  liveBadge: 'Live · assistant',
  connectingBadge: 'Connecting…',
  mainAria: 'SparkPilot by AutoSpark',
  pageTitle: 'SparkPilot Assistant',
};

type SparkPilotCopyBase = typeof EN;

const BN: SparkPilotCopyBase = {
  greeting:
    'হাই, আমি SparkPilot। আমি তালিকাভুক্ত গাড়ি ও সেবা সম্পর্কে উপলব্ধ তথ্য ব্যবহার করে প্রশ্নের উত্তর দিই। আপনি কী জানতে চান?',
  newConversation: 'নতুন কথোপকথন',
  navNew: 'নতুন কথোপকথন',
  navExplore: 'গাড়ি দেখুন',
  navCompare: 'গাড়ি তুলনা করুন',
  navPreorder: 'জাপান প্রি-অর্ডার',
  navBudget: 'অর্থায়ন সহায়তা',
  navService: 'সার্ভিস সেন্টার',
  navExpert: 'বিশেষজ্ঞের সাথে যোগাযোগ',
  intentExplore: '৩০ লাখের নিচে জাপানি গাড়ি দেখান।',
  intentCompare: 'Axio Hybrid এবং Honda Vezel তুলনা করে দিন।',
  intentBudget: 'আমার বাজেট ২৫ লাখের আশেপাশে অনুমান করতে সাহায্য করুন।',
  intentPreorder: 'আমি জাপান থেকে গাড়ি প্রি-অর্ডার করতে চাই।',
  intentService: 'আমার হাইব্রিড ব্যাটারি হেলথ চেক / সার্ভিস প্রয়োজন।',
  intentExpert: 'আমি AutoSpark বিশেষজ্ঞের সাথে কথা বলতে চাই।',
  intentDefault: 'আমার বাজেটের মধ্যে একটি পারিবারিক গাড়ি চাই।',
  errorApp: 'SparkPilot-এ পৌঁছাতে একটি সমস্যা হয়েছে। আবার চেষ্টা করুন। কিছু জমা দেওয়া হয়নি।',
  errorWidget: 'দুঃখিত, SparkPilot সাড়া দিতে পারেনি। আবার চেষ্টা করুন; কিছু জমা দেওয়া হয়নি।',
  noMatches: 'কোনো মিল পাওয়া যায়নি। বাজেট বাড়ান বা ফিল্টার সরান।',
  preferences: 'আপনার পছন্দ (এই চ্যাট)',
  hybrid: 'হাইব্রিড',
  lakh: 'লাখ',
  tabDiscover: 'আবিষ্কার',
  tabCompare: 'তুলনা',
  tabBudget: 'বাজেট',
  tabExpert: 'বিশেষজ্ঞ',
  budgetLabel: 'সর্বোচ্চ বাজেট (লাখ)',
  any: 'যেকোনো',
  make: 'ব্র্যান্ড',
  all: 'সব',
  hybridOnly: 'শুধু হাইব্রিড',
  expertPanelOpened: (model: string) => `${model}-এর জন্য বিশেষজ্ঞ প্যানেল খোলা হয়েছে।`,
  leadSubmitted: (reference: string) => `লিড ${reference} জমা হয়েছে।`,
  history: 'ইতিহাস (শুধু এই সেশন)',
  deleteConversation: (title: string) => `${title} মুছুন`,
  toggleTheme: 'থিম পরিবর্তন করুন',
  light: 'সাদা',
  dark: 'অন্ধকার',
  sectionsNav: 'SparkPilot বিভাগ',
  panelTabs: 'প্যানেল ট্যাব',
  discoveryPanel: 'আবিষ্কার প্যানেল',
  typing: 'SparkPilot উত্তর লিখছে',
  conversation: 'কথোপকথন',
  backToAutoSpark: 'AutoSpark-এ ফিরে যান',
  openMenu: 'মেনু খুলুন',
  sparkPilotMenu: 'SparkPilot মেনু',
  closeMenu: 'মেনু বন্ধ করুন',
  sparkPilotNav: 'SparkPilot নেভিগেশন',
  openDiscoveryTools: 'আবিষ্কার সরঞ্জাম খুলুন',
  connectingStatus: 'AI পরিষেবার সাথে সংযোগ হচ্ছে…',
  onlineStatus: 'সেলস ও সার্ভিস সহকারী · সংযুক্ত পরিষেবা যত দ্রুত অনুমতি দেয়, তত দ্রুত সাড়া দেয়',
  messagesAria: 'কথোপকথনের বার্তা',
  suggestedVehicles: 'প্রস্তাবিত গাড়ি',
  copied: 'কপি হয়েছে',
  copyResponse: 'উত্তর কপি করুন',
  retry: 'আবার চেষ্টা করুন',
  jumpLatest: 'সর্বশেষ বার্তায় যান',
  latest: 'সর্বশেষ',
  quickReplies: 'দ্রুত উত্তর',
  quick1: '২৫ লাখের নিচে পারিবারিক গাড়ি',
  quick2: 'হাইব্রিড এসইউভি অপশন',
  quick3: 'গাড়ি সার্ভিসের মূল্য',
  quick4: 'জাপান প্রি-অর্ডার',
  quick5: 'বিশেষজ্ঞের সাথে কথা বলুন',
  widgetQuick1: 'আমার আদর্শ গাড়ি খুঁজুন',
  widgetQuick2: 'গাড়ি সেবা ও মূল্য',
  widgetQuick3: 'বিশেষজ্ঞের সাথে কথা বলুন',
  inputLabel: 'SparkPilot-এ বার্তা দিন (পাঠাতে Enter, নতুন লাইনের জন্য Shift+Enter)',
  appPlaceholder: 'ইংরেজি বা বাংলায় জিজ্ঞেস করুন, যেমন: ২৫ লাখের নিচে পারিবারিক হাইব্রিড গাড়ি...',
  widgetPlaceholder: 'SparkPilot-এ জিজ্ঞেস করুন',
  stopResponse: 'উত্তর থামান',
  sendMessage: 'বার্তা পাঠান',
  disclaimer:
    'SparkPilot সেলস ও সার্ভিস সহকারী। বুকিংয়ের আগে দাম ও প্রাপ্যতা AutoSpark বিশেষজ্ঞ নিশ্চিত করেন।',
  discoveryTools: 'আবিষ্কার সরঞ্জাম',
  askSparkPilot: 'SparkPilot-এ জিজ্ঞেস করুন',
  serviceSubtitle: 'সেলস ও সার্ভিস সহকারী',
  newMessage: 'নতুন বার্তা',
  assistantDialog: 'SparkPilot সহকারী',
  headerStatus: 'সংযুক্ত · উপলব্ধ তথ্য থেকে উত্তর দেয়',
  openFullPage: 'পূর্ণ SparkPilot পৃষ্ঠা খুলুন',
  closeSparkPilot: 'SparkPilot বন্ধ করুন',
  tellMore: (model: string, variant: string) => `${model} ${variant} সম্পর্কে আরও বলুন।`,
  ready: 'প্রস্তুত',
  preorder: 'প্রি-অর্ডার',
  verify: 'বিশেষজ্ঞের সাথে নিশ্চিত করুন',
  fullPageLink: 'পূর্ণ SparkPilot খুলুন →',
  whatsAppGreeting: 'হ্যালো AutoSpark! পণ্য সম্পর্কে সাহায্য চাই।',
  welcomeHi: 'হাই, আমি',
  welcomeRole: 'AutoSpark সেলস ও সার্ভিস সহকারী।',
  welcomeCopy:
    'আমি তালিকাভুক্ত গাড়ি ও সেবা সম্পর্কে উপলব্ধ তথ্য ব্যবহার করে প্রশ্নের উত্তর দিই। আপনি কী জানতে চান?',
  domainSales: 'গাড়ি বিক্রয়',
  domainServices: 'গাড়ি সেবা',
  domainSalesDetail: 'গাড়ি ও দাম · জাপান প্রি-অর্ডার · অর্থায়ন',
  domainServicesDetail: 'রক্ষণাবেক্ষণ · এসি · মেরামত · ডিটেইলিং ও দাম',
  knowledgeDomains: 'জ্ঞানের ক্ষেত্র',
  welcomeAria: 'SparkPilot স্বাগতম',
  salesPrompt: 'আমি AutoSpark গাড়ি বিক্রয়ের বিকল্প দেখতে চাই।',
  servicesPrompt: 'গাড়ি সেবা সম্পর্কে আমার একটি প্রশ্ন আছে।',
  preorderSteps: ['গাড়ি', 'বাজেট ও বছর', 'সময়সূচী', 'পর্যালোচনা'],
  preorderHeading: (step: number) => `জাপান প্রি-অর্ডার · ধাপ ${step + 1} / 4`,
  desiredVehicle: 'কাঙ্ক্ষিত গাড়ি',
  vehicleExample: 'যেমন Toyota Axio Hybrid',
  budgetLakh: 'লাখে বাজেট',
  budgetPlaceholder: 'বাজেট (লাখ)',
  modelYear: 'মডেল বছর',
  year: 'বছর',
  timeline: 'সময়সূচী',
  immediately: 'অবিলম্বে',
  withinMonth: '১ মাসের মধ্যে',
  months1to3: '১–৩ মাস',
  flexible: 'নমনীয়',
  request: 'অনুরোধ:',
  requestNote: 'জমা দিলে একটি অনুরোধ তৈরি হবে, নিশ্চিত বুকিং বা নিলামে জয় নয়।',
  continue: 'চালিয়ে যান',
  sendRequest: 'অনুরোধ পাঠান',
  preorderPrompt: (vehicle: string, year: string, budget: string, timeline: string) =>
    `জাপান প্রি-অর্ডার অনুরোধ: ${vehicle}, বছর ${year}, বাজেট ${budget} লাখ, সময়সূচী ${timeline}।`,
  expertReviewPrompt: (plan: string) =>
    `এই পরিকল্পনা একজন বিশেষজ্ঞ দ্বারা পর্যালোচনা করুন: ${plan}।`,
  liveBadge: 'লাইভ · সহকারী',
  connectingBadge: 'সংযোগ হচ্ছে…',
  mainAria: 'অটোস্পার্ক দ্বারা SparkPilot',
  pageTitle: 'SparkPilot সহকারী',
};

const COPY: Record<Language, SparkPilotCopyBase> = { en: EN, bn: BN };

export function useSparkPilotCopy() {
  const { language, t } = useLanguage();
  return useMemo(
    () => ({
      ...COPY[language],
      close: t('common.close'),
      previous: t('common.previous'),
      next: t('common.next'),
    }),
    [language, t]
  );
}

export type SparkPilotCopy = ReturnType<typeof useSparkPilotCopy>;

export function SparkPilotStatusBadge({ isLive, copy }: { isLive: boolean; copy: SparkPilotCopy }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border text-[11px] font-bold px-2.5 py-1 uppercase tracking-wider ${isLive ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isLive ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'}`}
      />{' '}
      {isLive ? copy.liveBadge : copy.connectingBadge}
    </span>
  );
}

export function LocalizedWelcomeCard({
  compact = false,
  onAsk,
  reduceMotion = false,
  copy,
}: {
  compact?: boolean;
  onAsk: (message: string) => void;
  reduceMotion?: boolean;
  copy: SparkPilotCopy;
}) {
  const dark = useDark();
  const chip = dark
    ? 'border-border bg-card/5 hover:border-primary/40 hover:bg-card/10'
    : 'border-border bg-muted hover:border-primary/60 hover:bg-card hover:shadow-md';
  const domains = (
    <div
      className={`grid ${compact ? 'grid-cols-1 gap-1.5' : 'grid-cols-1 sm:grid-cols-2 gap-2'} mt-4`}
      role="group"
      aria-label={copy.knowledgeDomains}
    >
      <button
        onClick={() => onAsk(copy.salesPrompt)}
        className={`group rounded-2xl border px-3.5 py-3 text-left transition ${chip}`}
      >
        <span className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Car className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-[13px] font-extrabold tracking-tight">
              {copy.domainSales}
              <ArrowRight className="h-3 w-3 -translate-x-1 text-primary opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </span>
            {!compact && (
              <span className={`block text-[11px] leading-snug text-muted-foreground`}>
                {copy.domainSalesDetail}
              </span>
            )}
          </span>
        </span>
      </button>
      <button
        onClick={() => onAsk(copy.servicesPrompt)}
        className={`group rounded-2xl border px-3.5 py-3 text-left transition ${chip}`}
      >
        <span className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Wrench className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-[13px] font-extrabold tracking-tight">
              {copy.domainServices}
              <ArrowRight className="h-3 w-3 -translate-x-1 text-primary opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </span>
            {!compact && (
              <span className="block text-[11px] leading-snug text-muted-foreground">
                {copy.domainServicesDetail}
              </span>
            )}
          </span>
        </span>
      </button>
    </div>
  );
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`mx-auto ${compact ? 'max-w-none' : 'max-w-xl pb-2 pt-1 text-center'}`}
      aria-label={copy.welcomeAria}
    >
      <div className={`relative inline-block ${compact ? '' : 'mb-3'}`}>
        <span
          className="absolute inset-0 rounded-[18px] bg-gradient-brand opacity-60 blur-lg"
          aria-hidden
        />
        <span className="relative block">
          <SparkMark size={compact ? 44 : 60} />
        </span>
      </div>
      <div className={compact ? 'mt-2.5' : ''}>
        <p
          className={`${compact ? 'text-base' : 'text-2xl sm:text-3xl'} font-extrabold leading-tight tracking-tight`}
        >
          {copy.welcomeHi}{' '}
          <span className="bg-gradient-brand bg-clip-text text-transparent">SparkPilot</span>
        </p>
        <p
          className={`${compact ? 'mt-0.5 text-[13px]' : 'mt-1.5 text-sm sm:text-base'} font-semibold text-muted-foreground`}
        >
          {copy.welcomeRole}
        </p>
        <p
          className={`${compact ? 'mt-1 text-[12.5px]' : 'mt-2 text-sm'} leading-relaxed text-muted-foreground`}
        >
          {copy.welcomeCopy}
        </p>
      </div>
      {domains}
    </motion.div>
  );
}

const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Floating SparkPilot assistant: fixed on the RIGHT side of every page.
 * Full-screen sheet on phones, docked card from sm up; full experience at /sparkpilot.
 */
export function SparkPilotWidget() {
  const { theme } = useTheme();
  const copy = useSparkPilotCopy();
  const dark = theme === 'dark';
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'seed', role: 'assistant', createdAt: Date.now(), kind: 'welcome', text: copy.greeting },
  ]);
  const [prefs, setPrefs] = useState<CustomerPreferences>({});
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const [aiLive, setAiLive] = useState<boolean | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const stickRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  useFocusTrap(open, sectionRef);
  // Pin the sheet to the visual viewport while the soft keyboard is open (iOS).
  const vv = useVisualViewport(open);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent).detail as { message?: string } | undefined;
      setOpen(true);
      setUnread(false);
      if (detail?.message) void sendRef.current(detail.message);
    };
    window.addEventListener(SPARKPILOT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(SPARKPILOT_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length, busy, open]);

  // Open/close side effects: body scroll lock, focus in/out, Esc to close
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !sectionRef.current) return;
      const focusable = sectionRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Restore focus to the launcher after close (launcher remounts)
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const el = document.getElementById('sparkpilot-launcher');
      if (el instanceof HTMLElement) el.focus({ preventScroll: true });
    }
  }, [open]);

  const send = useCallback(
    async (raw: string, opts?: { history?: ChatMessage[] }) => {
      const text = raw.trim();
      if (!text || busy) return;
      setBusy(true);
      const history = opts?.history ?? messages;
      setMessages((p) => [
        ...p,
        { id: uid(), role: 'user', text, createdAt: Date.now(), status: 'sent' },
      ]);
      setInput('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const r = await respond(history, text, prefs, { signal: controller.signal });
        setAiLive(r.isLive !== false);
        setPrefs((p) => ({ ...p, ...r.prefs }));
        setMessages((p) => [
          ...p,
          {
            id: uid(),
            role: 'assistant',
            text: r.text,
            createdAt: Date.now(),
            status: 'sent',
            vehicles: r.vehicles,
          },
        ]);
        if (!openRef.current) setUnread(true);
      } catch (e) {
        // User pressed Stop → end the turn silently; real failures get a retry UI.
        if (!isAbortError(e)) {
          setMessages((p) => [
            ...p,
            {
              id: uid(),
              role: 'assistant',
              text: copy.errorWidget,
              createdAt: Date.now(),
              status: 'failed',
            },
          ]);
        }
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages, prefs, copy.errorWidget]
  );

  const sendRef = useRef(send);
  sendRef.current = send;

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
  }, []);

  /** Retry a failed turn: drop the failed reply + its prompt, re-run fresh. */
  const retry = (m: ChatMessage) => {
    if (busy) return;
    const idx = messages.findIndex((x) => x.id === m.id);
    if (idx < 0) return;
    const prior = messages.slice(0, idx);
    let lastUserIdx = -1;
    for (let i = prior.length - 1; i >= 0; i--) {
      if (prior[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx < 0) {
      setMessages(prior);
      return;
    }
    const lastUser = prior[lastUserIdx];
    const base = prior.filter((_, i) => i !== lastUserIdx);
    setMessages(base);
    void send(lastUser.text, { history: base });
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const stuck = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    stickRef.current = stuck;
    setShowJump(!stuck && el.scrollHeight - el.clientHeight > 240);
  };

  const jump = () => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    stickRef.current = true;
    setShowJump(false);
  };

  return (
    <>
      {/* Floating entry point: RIGHT side, above safe area */}
      {!open && (
        <motion.button
          id="sparkpilot-launcher"
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => {
            setOpen(true);
            setUnread(false);
          }}
          aria-label={copy.askSparkPilot}
          className="fixed z-toast right-4 sm:right-6 rounded-full bg-primary p-[3px] shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ bottom: 'calc(env(safe-area-inset-bottom,0px) + 16px)' }}
        >
          <span className="relative flex items-center gap-2 rounded-full bg-card py-1.5 pl-1.5 pr-4">
            <SparkMark size={36} />
            <span className="text-left leading-tight">
              <span className="block text-[13px] font-extrabold text-foreground">
                {copy.askSparkPilot}
              </span>
              <span className="block text-[10px] font-medium opacity-60">
                {copy.serviceSubtitle}
              </span>
            </span>
            {unread && (
              <span
                className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-card bg-destructive"
                aria-label={copy.newMessage}
              />
            )}
          </span>
        </motion.button>
      )}

      {/* Full-screen sheet on phones · docked card from sm up */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-modal bg-black/50 hidden sm:block sm:bg-black/30"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.section
              ref={sectionRef}
              role="dialog"
              aria-modal="true"
              aria-label={copy.assistantDialog}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0.6, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="fixed inset-0 z-modal flex flex-col overflow-hidden border-border bg-card text-foreground shadow-2xl sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-3rem))] sm:w-[420px] sm:rounded-2xl sm:border"
              style={vv ? { top: vv.top, height: vv.h } : undefined}
            >
              <header className="flex items-center gap-2.5 border-b border-border px-3 py-2.5 pt-[max(env(safe-area-inset-top,0px),0.625rem)] sm:px-4 sm:pt-2.5">
                <SparkMark size={30} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm leading-tight">
                    SparkPilot <span className="font-medium opacity-50 text-xs">by AutoSpark</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-[11px] opacity-60">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${aiLive === false ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    />{' '}
                    {aiLive === false ? copy.connectingStatus : copy.headerStatus}
                  </p>
                </div>
                <span className="hidden xs:inline-flex">
                  <SparkPilotStatusBadge isLive={aiLive !== false} copy={copy} />
                </span>
                <Link
                  to="/sparkpilot"
                  aria-label={copy.openFullPage}
                  className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2.5 hover:bg-muted sm:inline-flex"
                  onClick={() => setOpen(false)}
                >
                  <Maximize2 className="w-4 h-4" />
                </Link>
                <button
                  aria-label={copy.closeSparkPilot}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2.5 hover:bg-muted"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

              <div className="relative flex-1 min-h-0">
                <div
                  ref={listRef}
                  onScroll={onScroll}
                  className="absolute inset-0 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-3"
                  role="log"
                  aria-live="polite"
                  aria-relevant="additions text"
                  aria-label={copy.messagesAria}
                >
                  {messages.map((m) =>
                    m.kind === 'welcome' ? (
                      <LocalizedWelcomeCard
                        key={m.id}
                        compact
                        onAsk={(t) => void send(t)}
                        reduceMotion={reduceMotion}
                        copy={copy}
                      />
                    ) : (
                      <div
                        key={m.id}
                        className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {m.role === 'assistant' && <SparkMark size={26} />}
                        <div
                          className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[14px] leading-relaxed ${
                            m.role === 'user'
                              ? 'rounded-br-md bg-primary text-primary-foreground'
                              : dark
                                ? 'rounded-bl-md border border-border bg-card/50'
                                : 'rounded-bl-md border border-border bg-muted'
                          }`}
                        >
                          <p>
                            {m.role === 'assistant' && m.status !== 'failed' ? (
                              <RevealText text={m.text} reduce={reduceMotion} />
                            ) : (
                              m.text
                            )}
                          </p>
                          {m.vehicles && m.vehicles.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {m.vehicles.map((v) => (
                                <button
                                  key={v.id}
                                  onClick={() => void send(copy.tellMore(v.model, v.variant))}
                                  className="block min-h-[44px] w-full rounded-lg border border-primary/30 bg-primary/10 px-2.5 text-left text-xs font-semibold"
                                >
                                  {v.model} · {vehiclePriceLabel(v)} ·{' '}
                                  {v.stock === 'ready' ? copy.ready : copy.preorder}{' '}
                                  <span className="font-normal opacity-60">· {copy.verify}</span>
                                </button>
                              ))}
                            </div>
                          )}
                          {m.status === 'failed' && (
                            <button
                              onClick={() => retry(m)}
                              className="-mx-2 mt-1.5 inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-bold text-destructive"
                            >
                              <RotateCcw className="w-3 h-3" /> {copy.retry}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  )}
                  {busy && (
                    <div className="flex gap-2" aria-label={copy.typing}>
                      <SparkMark size={26} />
                      <div
                        className={`flex gap-1.5 rounded-2xl px-4 py-3 ${dark ? 'bg-card/50' : 'bg-muted'}`}
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.span
                            key={i}
                            className="h-2 w-2 rounded-full bg-primary"
                            animate={reduceMotion ? {} : { opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {showJump && !busy && (
                    <motion.button
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      onClick={jump}
                      aria-label={copy.jumpLatest}
                      className="absolute bottom-3 left-1/2 z-10 inline-flex min-h-[44px] -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-lg transition"
                    >
                      <ChevronDown className="h-4 w-4 text-primary" /> {copy.latest}
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <div
                className="flex gap-1.5 overflow-x-auto px-3 pb-1 scrollbar-hide"
                role="group"
                aria-label={copy.quickReplies}
              >
                {[copy.widgetQuick1, copy.widgetQuick2, copy.widgetQuick3].map((q) => (
                  <button
                    key={q}
                    onClick={() => void send(q)}
                    disabled={busy}
                    className="min-h-[44px] shrink-0 rounded-full border border-border px-4 text-xs font-semibold hover:bg-muted disabled:opacity-40"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                className="border-t border-border px-3 pb-[max(env(safe-area-inset-bottom,0px),0.75rem)] pt-2 sm:pb-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(input);
                }}
              >
                <div className="flex items-end gap-2 rounded-xl border border-border bg-card/50 px-2 py-1.5 focus-within:border-primary/50">
                  <label htmlFor="sparkai-widget-input" className="sr-only">
                    {copy.inputLabel}
                  </label>
                  <textarea
                    id="sparkai-widget-input"
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send(input);
                      }
                    }}
                    placeholder={copy.widgetPlaceholder}
                    rows={1}
                    disabled={busy}
                    autoComplete="off"
                    enterKeyHint="send"
                    className="flex-1 bg-transparent resize-none outline-none text-base px-2 py-2 placeholder:opacity-50 min-w-0 max-h-28"
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.style.height = 'auto';
                      el.style.height = Math.min(el.scrollHeight, 112) + 'px';
                    }}
                  />
                  {busy ? (
                    <button
                      type="button"
                      aria-label={copy.stopResponse}
                      onClick={stop}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-destructive/15 p-2.5 text-destructive"
                    >
                      <Square className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      aria-label={copy.sendMessage}
                      disabled={!input.trim() || busy}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-primary p-2.5 text-primary-foreground disabled:opacity-40"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
                  <Link
                    to="/sparkpilot"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[32px] items-center text-[11px] font-semibold text-primary hover:underline"
                  >
                    {copy.fullPageLink}
                  </Link>
                  <a
                    href={buildWhatsAppUrl(copy.whatsAppGreeting)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center gap-1 text-[11px] font-semibold opacity-70 hover:opacity-100"
                  >
                    <MessageCircle className="w-3 h-3" /> {SPARKPILOT_CONFIG.phoneDisplay}
                  </a>
                </div>
              </form>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

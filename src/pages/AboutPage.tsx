import {
  Award,
  Shield,
  Users,
  TrendingUp,
  Target,
  Eye,
  Car,
  Phone,
  Mail,
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Music2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Card } from '../components/ui/Card';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import BrandShowcase3D from '../components/BrandShowcase3D';
import { lazy, Suspense } from 'react';
const TeamCard = lazy(() => import('../components/about/TeamCard'));

export const AboutPage = () => {
  // Showroom and Service Center Details
  const showroom = {
    address:
      'Station Road, Near Shuvo Petroleum, Sheroil, Ghoramara, Boalia Rajshahi, Rajshahi, Bangladesh, 6207',
    city: 'Rajshahi, Rajshahi Division, Bangladesh',
    website: 'autosparkbd.com',
    youtube: 'https://www.youtube.com/@autosparkbd1131',
    tiktok: 'https://www.tiktok.com/@auto_spark0',
    phone: '+880 1760-401605',
    email: 'autosparkbd@gmail.com',
    name: 'AutoSpark',
    logo: `${import.meta.env.BASE_URL}logo/logoAS3.svg`,
  };
  const serviceCenter = {
    address: 'Meherchandi, West Side of School Mor, Rajshahi, Rajshahi, Bangladesh, 6202',
    city: 'Rajshahi, Rajshahi Division, Bangladesh',
    website: 'autosparkbd.com',
    youtube: 'https://www.youtube.com/@autosparkbd1131',
    tiktok: 'http://www.tiktok.com/@easycareeasylife',
    phone: '+880 1321-233670',
    email: 'autosparkbd@gmail.com',
    name: 'Auto Spark Service Center',
    logo: `${import.meta.env.BASE_URL}logo/logoassc.svg`,
  };
  const { language } = useLanguage();
  const { theme } = useTheme();
  // reduced motion and isMobile checks removed (unused in this page)

  // Company Values
  const values = [
    {
      icon: Award,
      title: language === 'en' ? 'Vehicle Checks' : 'গাড়ি যাচাই',
      description:
        language === 'en'
          ? 'We inspect vehicles and share available condition and history details before purchase'
          : 'কেনার আগে আমরা গাড়ি যাচাই করি এবং উপলব্ধ অবস্থা ও ইতিহাসের তথ্য শেয়ার করি',
    },
    {
      icon: Shield,
      title: language === 'en' ? 'Trust & Transparency' : 'বিশ্বাস ও স্বচ্ছতা',
      description:
        language === 'en'
          ? 'Available vehicle history, clear pricing, and documented agreements'
          : 'উপলব্ধ গাড়ির ইতিহাস, স্বচ্ছ মূল্য এবং নথিভুক্ত চুক্তি',
    },
    {
      icon: Users,
      title: language === 'en' ? 'Customer First' : 'গ্রাহক প্রথম',
      description:
        language === 'en'
          ? 'Support tailored to your questions and requirements'
          : 'আপনার প্রশ্ন ও চাহিদা অনুযায়ী সহায়তা',
    },
    {
      icon: TrendingUp,
      title: language === 'en' ? 'Continuous Improvement' : 'ক্রমাগত উন্নতি',
      description:
        language === 'en'
          ? 'We review feedback and refine how we present and service vehicles'
          : 'আমরা মতামত পর্যালোচনা করি এবং গাড়ি উপস্থাপন ও সার্ভিসের পদ্ধতি উন্নত করি',
    },
  ];

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  return (
    <>
      <PageHead path="/about" />
      <div>
        <header className="container-fluid pb-8 pt-28">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {language === 'en' ? 'About' : 'সম্পর্কে'}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {language === 'en' ? 'About AutoSpark' : 'অটো স্পার্ক সম্পর্কে'}
          </h1>
        </header>
        <div>
          <section className="container mx-auto px-4 py-8">
            <h2 className="mb-8 text-center text-2xl font-bold text-foreground">
              {language === 'en'
                ? 'Showroom & Service Center Details'
                : 'শোরুম ও সার্ভিস সেন্টারের বিবরণ'}
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Card className="flex flex-col items-center p-6 text-center">
                <img src={showroom.logo} alt="Showroom Logo" className="mb-4 h-16 w-16" />
                <h3 className="mb-2 text-xl font-bold text-primary">{showroom.name}</h3>
                <div className="mb-2 text-sm text-muted-foreground">{showroom.address}</div>
                <div className="mb-2 text-xs text-muted-foreground">{showroom.city}</div>
                <div className="mb-2 flex flex-wrap justify-center gap-2">
                  <a href={`tel:${showroom.phone}`} className="text-xs underline text-primary">
                    {showroom.phone}
                  </a>
                  <a href={`mailto:${showroom.email}`} className="text-xs underline text-primary">
                    {showroom.email}
                  </a>
                  <a
                    href={`https://${showroom.website}`}
                    className="text-xs underline text-primary"
                  >
                    {showroom.website}
                  </a>
                </div>
                <div className="mb-2 flex gap-4">
                  <a
                    href="https://www.facebook.com/autosparkbd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Facebook className="h-6 w-6" />
                  </a>
                  <a
                    href="https://www.instagram.com/autosparkbd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Instagram className="h-6 w-6" />
                  </a>
                  <a
                    href="https://www.youtube.com/@autosparkbd1131"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Youtube className="h-6 w-6" />
                  </a>
                  <a
                    href="https://www.tiktok.com/@auto_spark0"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Music2 className="h-6 w-6" />
                  </a>
                </div>
              </Card>
              <Card className="flex flex-col items-center p-6 text-center">
                <img
                  src={serviceCenter.logo}
                  alt="Service Center Logo"
                  className="mb-4 h-16 w-16"
                />
                <h3 className="mb-2 text-xl font-bold text-primary">{serviceCenter.name}</h3>
                <div className="mb-2 text-sm text-muted-foreground">{serviceCenter.address}</div>
                <div className="mb-2 text-xs text-muted-foreground">{serviceCenter.city}</div>
                <div className="mb-2 text-xs text-muted-foreground">
                  <a href={`tel:${serviceCenter.phone}`} className="underline text-primary">
                    {serviceCenter.phone}
                  </a>
                  <span className="mx-2">·</span>
                  <a href={`mailto:${serviceCenter.email}`} className="underline text-primary">
                    {serviceCenter.email}
                  </a>
                </div>
                <div className="mb-2 flex gap-4">
                  <a
                    href="https://www.facebook.com/autosparkbd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Facebook className="h-6 w-6" />
                  </a>
                  <a
                    href="https://www.instagram.com/autosparkbd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Instagram className="h-6 w-6" />
                  </a>
                  <a
                    href="https://www.youtube.com/@autosparkbd1131"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Youtube className="h-6 w-6" />
                  </a>
                  <a
                    href="http://www.tiktok.com/@easycareeasylife"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Music2 className="h-6 w-6" />
                  </a>
                </div>
              </Card>
            </div>
          </section>
          {/* ...existing code... */}
          <div className="min-h-screen bg-background">
            <div className="relative h-[clamp(420px,75vw,560px)] overflow-hidden">
              <motion.div
                className="absolute inset-0 z-0 animate-gradientMove bg-gradient-to-br from-primary/25 via-primary/15 to-primary/10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                style={{ backgroundSize: '200% 200%', backgroundPosition: '0% 50%' }}
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-0 z-0">
                <motion.button
                  className="group absolute left-10 top-16 focus:outline-none"
                  animate={{ y: [0, -20, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 6, repeat: Infinity }}
                  aria-label={language === 'en' ? 'Inventory' : 'ইনভেন্টরি'}
                >
                  <Car className="h-10 w-10 text-primary-foreground drop-shadow-lg" />
                  <span className="sr-only">{language === 'en' ? 'Inventory' : 'ইনভেন্টরি'}</span>
                  <span className="absolute left-12 top-0 rounded bg-card px-2 py-1 text-xs text-card-foreground opacity-0 shadow-lg transition-opacity group-focus:opacity-100 group-hover:opacity-100">
                    {language === 'en' ? 'Inventory' : 'ইনভেন্টরি'}
                  </span>
                </motion.button>
                <motion.button
                  className="group absolute right-16 top-24 focus:outline-none"
                  animate={{ y: [0, 15, 0], scale: [1, 1.08, 1] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  aria-label={language === 'en' ? 'Showroom' : 'শোরুম'}
                >
                  <Award className="h-10 w-10 text-primary-foreground drop-shadow-lg" />
                  <span className="sr-only">{language === 'en' ? 'Showroom' : 'শোরুম'}</span>
                  <span className="absolute right-12 top-0 rounded bg-card px-2 py-1 text-xs text-card-foreground opacity-0 shadow-lg transition-opacity group-focus:opacity-100 group-hover:opacity-100">
                    {language === 'en' ? 'Showroom' : 'শোরুম'}
                  </span>
                </motion.button>
                <motion.button
                  className="group absolute bottom-20 left-24 focus:outline-none"
                  animate={{ y: [0, -10, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 7, repeat: Infinity }}
                  aria-label={language === 'en' ? 'Service' : 'সার্ভিস'}
                >
                  <Shield className="h-10 w-10 text-primary-foreground drop-shadow-lg" />
                  <span className="sr-only">{language === 'en' ? 'Service' : 'সার্ভিস'}</span>
                  <span className="absolute bottom-0 left-12 rounded bg-card px-2 py-1 text-xs text-card-foreground opacity-0 shadow-lg transition-opacity group-focus:opacity-100 group-hover:opacity-100">
                    {language === 'en' ? 'Service' : 'সার্ভিস'}
                  </span>
                </motion.button>
                <motion.button
                  className="group absolute bottom-16 right-24 focus:outline-none"
                  animate={{ y: [0, 12, 0], scale: [1, 1.12, 1] }}
                  transition={{ duration: 6, repeat: Infinity }}
                  aria-label={language === 'en' ? 'Contact' : 'যোগাযোগ'}
                >
                  <Phone className="h-10 w-10 text-primary-foreground drop-shadow-lg" />
                  <span className="sr-only">{language === 'en' ? 'Contact' : 'যোগাযোগ'}</span>
                  <span className="absolute bottom-0 right-12 rounded bg-card px-2 py-1 text-xs text-card-foreground opacity-0 shadow-lg transition-opacity group-focus:opacity-100 group-hover:opacity-100">
                    {language === 'en' ? 'Contact' : 'যোগাযোগ'}
                  </span>
                </motion.button>
              </div>
              <div className="relative container mx-auto flex h-full items-center px-4">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="max-w-3xl"
                >
                  <motion.div
                    className="mb-4 h-1 w-32 rounded-full bg-gradient-to-r from-primary via-primary/70 to-primary"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    style={{ transformOrigin: 'left' }}
                    aria-hidden="true"
                  />
                  <motion.span
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/20 px-4 py-2 text-sm font-medium text-primary-foreground"
                  >
                    {language === 'en' ? 'Rajshahi, Bangladesh' : 'রাজশাহী, বাংলাদেশ'}
                  </motion.span>
                  <motion.h2
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mb-4 text-3xl font-bold text-primary-foreground sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl"
                  >
                    {language === 'en' ? 'About Auto Spark BD' : 'অটো স্পার্ক বিডি সম্পর্কে'}
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.6 }}
                    className="max-w-2xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg md:text-xl"
                  >
                    {language === 'en'
                      ? 'A bilingual showroom and service center in Rajshahi for premium vehicles.'
                      : 'রাজশাহীতে প্রিমিয়াম গাড়ির জন্য একটি দ্বিভাষিক শোরুম ও সার্ভিস সেন্টার।'}
                  </motion.p>
                </motion.div>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-4 py-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mx-auto mb-12 max-w-5xl"
            >
              <div className="mb-6 text-center">
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">
                  {language === 'en' ? 'Our Work' : 'আমাদের কাজ'}
                </span>
                <h2 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">
                  {language === 'en' ? 'About Auto Spark BD' : 'অটো স্পার্ক বিডি সম্পর্কে'}
                </h2>
              </div>
              <Card className="border-border bg-card p-8 md:p-12">
                <div className="prose prose-lg max-w-none space-y-4 leading-relaxed text-muted-foreground">
                  <p>
                    {language === 'en'
                      ? 'Auto Spark BD operates a showroom in Rajshahi and a separate service center in the city. We help buyers review vehicle details and paperwork before purchase, and support them after delivery.'
                      : 'অটো স্পার্ক বিডি রাজশাহীতে একটি শোরুম এবং শহরে একটি পৃথক সার্ভিস সেন্টার পরিচালনা করে। আমরা ক্রেতাদের কেনার আগে গাড়ির বিবরণ ও কাগজপত্র দেখতে সাহায্য করি এবং ডেলিভারির পরে সহায়তা করি।'}
                  </p>
                  <p>
                    {language === 'en'
                      ? 'Our focus is on clear information, careful inspection, and practical after-sales support for the vehicles we handle.'
                      : 'আমাদের ফোকাস হলো স্বচ্ছ তথ্য, যত্নশীল যাচাই এবং আমরা যে গাড়িগুলো পরিচালনা করি তার ব্যবহারিক বিক্রয়োত্তর সহায়তা।'}
                  </p>
                </div>
              </Card>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mb-12 grid gap-8 md:grid-cols-2"
            >
              <motion.div variants={fadeInUp}>
                <Card className="relative h-full overflow-hidden border-border bg-card p-8">
                  <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/10"></div>
                  <div className="relative">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                      <Target className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-foreground">
                      {language === 'en' ? 'Our Mission' : 'আমাদের মিশন'}
                    </h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {language === 'en'
                        ? 'To make vehicle information clear and accessible, and to support customers before and after purchase.'
                        : 'গাড়ির তথ্য স্বচ্ছ ও সুলভ করা এবং কেনার আগে ও পরে গ্রাহকদের সহায়তা করা।'}
                    </p>
                  </div>
                </Card>
              </motion.div>
              <motion.div variants={fadeInUp}>
                <Card className="relative h-full overflow-hidden border-border bg-card p-8">
                  <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/10"></div>
                  <div className="relative">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                      <Eye className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="mb-4 text-2xl font-bold text-foreground">
                      {language === 'en' ? 'Our Vision' : 'আমাদের ভিশন'}
                    </h3>
                    <p className="leading-relaxed text-muted-foreground">
                      {language === 'en'
                        ? 'To build a dependable showroom and service experience in Rajshahi, guided by transparency and consistent support.'
                        : 'স্বচ্ছতা ও অব্যাহত সহায়তার ভিত্তিতে রাজশাহীতে একটি নির্ভরযোগ্য শোরুম ও সার্ভিস অভিজ্ঞতা গড়ে তোলা।'}
                    </p>
                  </div>
                </Card>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-12"
            >
              <div className="mb-6 text-center">
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">
                  {language === 'en' ? 'Leadership' : 'নেতৃত্ব'}
                </span>
                <h2 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">
                  {language === 'en' ? 'Meet Our Founder' : 'আমাদের প্রতিষ্ঠাতার সাথে পরিচিত হন'}
                </h2>
              </div>
              <Card className="relative overflow-hidden border-border bg-card p-8 md:p-12">
                <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-primary/5"></div>
                <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-primary/5"></div>
                <div className="relative grid gap-8 md:grid-cols-3 md:items-center">
                  <div className="md:col-span-1">
                    <div className="relative">
                      <div className="absolute inset-0 rotate-3 rounded-2xl bg-gradient-to-br from-primary to-primary/70"></div>
                      <div className="relative flex h-80 w-full flex-col items-center justify-center rounded-2xl bg-card text-card-foreground shadow-xl">
                        <span className="text-5xl font-bold text-primary">ABM</span>
                        <span className="mt-4 text-sm text-muted-foreground">
                          {language === 'en' ? 'Founder' : 'প্রতিষ্ঠাতা'}
                        </span>
                      </div>
                      <div className="absolute -bottom-4 -right-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground shadow-lg">
                        <span className="font-bold">
                          {language === 'en' ? 'Founder & CEO' : 'প্রতিষ্ঠাতা ও সিইও'}
                        </span>
                      </div>
                      <div className="absolute -bottom-12 left-4 rounded-md bg-card px-3 py-1 text-card-foreground shadow-sm">
                        <span className="font-semibold">
                          {language === 'en'
                            ? 'A. B. M. Raihanul Amin'
                            : 'এ. বি. এম. রায়হানুল আমিন'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-6 text-center md:col-span-1">
                    <div>
                      <h3 className="mb-2 text-3xl font-bold text-foreground">
                        {language === 'en' ? 'A. B. M. Raihanul Amin' : 'এ. বি. এম. রায়হানুল আমিন'}
                      </h3>
                      <p className="text-lg font-semibold text-primary">
                        {language === 'en'
                          ? 'Founder, Managing Director & CEO'
                          : 'প্রতিষ্ঠাতা, ব্যবস্থাপনা পরিচালক ও সিইও'}
                      </p>
                    </div>
                    <div className="max-w-xl space-y-4 leading-relaxed text-muted-foreground">
                      <p>
                        {language === 'en'
                          ? 'A. B. M. Raihanul Amin leads Auto Spark BD with a focus on clear vehicle information and customer trust. Our showroom and service center in Rajshahi support buyers before and after purchase.'
                          : 'এ. বি. এম. রায়হানুল আমিন স্বচ্ছ গাড়ির তথ্য ও গ্রাহকের বিশ্বাসের উপর গুরুত্ব দিয়ে অটো স্পার্ক বিডির নেতৃত্ব দিচ্ছেন। রাজশাহীতে আমাদের শোরুম ও সার্ভিস সেন্টার কেনার আগে ও পরে ক্রেতাদের সহায়তা করে।'}
                      </p>
                      <p>
                        {language === 'en'
                          ? 'Our approach is to share available details, answer questions directly, and provide practical support after delivery.'
                          : 'আমাদের পদ্ধতি হলো উপলব্ধ তথ্য শেয়ার করা, সরাসরি প্রশ্নের উত্তর দেওয়া এবং ডেলিভারির পরে ব্যবহারিক সহায়তা করা।'}
                      </p>
                    </div>
                    <div className="flex justify-center gap-4 pt-4">
                      <a
                        href={showroom.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        aria-label="YouTube"
                      >
                        <Youtube className="h-5 w-5" />
                      </a>
                      <a
                        href={`tel:${showroom.phone}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        aria-label="Phone"
                      >
                        <Phone className="h-5 w-5" />
                      </a>
                      <a
                        href={`mailto:${showroom.email}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        aria-label="Email"
                      >
                        <Mail className="h-5 w-5" />
                      </a>
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <div className="relative">
                      <div className="absolute inset-0 -rotate-3 rounded-2xl bg-gradient-to-br from-primary to-primary/70"></div>
                      <img
                        src="/maam/tony.webp"
                        alt="Suriya Parvin Tony"
                        className="relative h-80 w-full rounded-2xl object-cover object-top shadow-xl"
                        loading="lazy"
                        width={400}
                        height={500}
                        decoding="async"
                      />
                      <div className="absolute -bottom-4 -left-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground shadow-lg">
                        <span className="font-bold">
                          {language === 'en' ? 'Co-Founder' : 'সহ-প্রতিষ্ঠাতা'}
                        </span>
                      </div>
                      <div className="absolute -bottom-12 right-4 rounded-md bg-card px-3 py-1 text-card-foreground shadow-sm">
                        <span className="font-semibold">
                          {language === 'en' ? 'Suriya Parvin Tony' : 'সুরাইয়া পারভীন টনি'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="mb-6 text-center">
                <span className="text-sm font-semibold uppercase tracking-wider text-primary">
                  {language === 'en' ? 'What We Stand For' : 'আমরা কিসের পক্ষে দাঁড়াই'}
                </span>
                <h2 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">
                  {language === 'en' ? 'Our Core Values' : 'আমাদের মূল মূল্যবোধ'}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {values.map((value, index) => (
                  <motion.div key={index} variants={fadeInUp}>
                    <Card className="h-full border-border bg-card p-6 text-center transition-all duration-300 hover:border-primary/30 hover:shadow-lg">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                        <value.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="mb-3 text-xl font-bold text-foreground">{value.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {value.description}
                      </p>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Meet Our Experts Section - Timeline Style */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-16 sm:mb-12"
            >
              <div className="text-center mb-8 sm:mb-12">
                <span className="text-[#D6001C] font-semibold text-xs sm:text-sm uppercase tracking-wider">
                  {language === 'en'
                    ? 'The People Behind Our Success'
                    : 'আমাদের সাফল্যের পেছনের মানুষ'}
                </span>
                <h2
                  className={`text-2xl sm:text-3xl md:text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-2`}
                >
                  {language === 'en' ? 'Meet Our Experts' : 'আমাদের বিশেষজ্ঞদের সাথে পরিচিত হন'}
                </h2>
              </div>

              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-3 sm:left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#D6001C] via-[#D6001C]/50 to-transparent transform md:-translate-x-1/2"></div>

                {/* Expert 1 - Farhan Kabir (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Farhan Kabir' : 'ফারহান কবির',
                          role:
                            language === 'en'
                              ? 'Lead Engineer / Lead Developer'
                              : 'প্রধান প্রকৌশলী / প্রধান ডেভেলপার',
                          title: language === 'en' ? 'Lead Engineer' : 'লিড ইঞ্জিনিয়ার',
                          image:
                            'https://images.pexels.com/photos/34067041/pexels-photo-34067041.png?auto=compress&cs=tinysrgb&w=600&fm=webp',
                          bio:
                            language === 'en'
                              ? 'Driving digital innovation and creating seamless experiences for our customers.'
                              : 'ডিজিটাল উদ্ভাবন চালনা এবং গ্রাহকদের জন্য নিরবচ্ছিন্ন অভিজ্ঞতা তৈরি করছেন।',
                          website: 'https://farhankabir.tech/',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* (Removed two experts per request) */}

                {/* Expert 2 - Abu Hasan (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Abu Hasan' : 'আবু হাসান',
                          role: language === 'en' ? 'General Manager' : 'জেনারেল ম্যানেজার',
                          title: language === 'en' ? 'Leadership' : 'নেতৃত্ব',
                          image:
                            'https://images.pexels.com/photos/36705238/pexels-photo-36705238.png?auto=compress&cs=tinysrgb&w=600&fm=webp',
                          bio:
                            language === 'en'
                              ? 'Leading our operations with strategic vision and excellence in customer service.'
                              : 'কৌশলগত দৃষ্টিভঙ্গি এবং গ্রাহক সেবায় উৎকর্ষতার সাথে আমাদের কার্যক্রম পরিচালনা করছেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 3 - SM Sohan (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Card
                      className={`p-4 sm:p-6 ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white'} overflow-hidden group hover:shadow-xl transition-all duration-300`}
                    >
                      <div className="flex flex-col md:flex-row-reverse md:items-center gap-4">
                        <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 mx-auto md:mx-0 flex-shrink-0">
                          <img
                            src="https://images.pexels.com/photos/36965692/pexels-photo-36965692.png"
                            alt="SM Sohan"
                            className="w-full h-full rounded-full object-cover border-3 border-[#D6001C]/30 group-hover:border-[#D6001C] transition-colors duration-300"
                            loading="lazy"
                            width={208}
                            height={208}
                            decoding="async"
                          />
                          <motion.div
                            className="absolute -top-1 -right-1 bg-[#D6001C] text-white p-1.5 rounded-full text-xs shadow-lg"
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: 0.6,
                            }}
                          >
                            <Car className="w-3 h-3" />
                          </motion.div>
                        </div>
                        <div className="text-center md:text-right flex-1">
                          <span className="text-[#D6001C] font-bold text-xs sm:text-sm flex items-center gap-1">
                            <Car className="w-3 h-3" /> Sales Expert
                          </span>
                          <h4
                            className={`text-lg sm:text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-1`}
                          >
                            {language === 'en' ? 'SM Sohan' : 'এস এম সোহান'}
                          </h4>
                          <p className="text-[#D6001C] font-semibold text-xs sm:text-sm mb-2">
                            {language === 'en'
                              ? 'Senior Sales Executive'
                              : 'সিনিয়র সেলস এক্সিকিউটিভ'}
                          </p>
                          <p
                            className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-xs sm:text-sm`}
                          >
                            {language === 'en'
                              ? 'Helping customers find their perfect vehicle with personalized guidance.'
                              : 'ব্যক্তিগত নির্দেশনার মাধ্যমে গ্রাহকদের তাদের নিখুঁত গাড়ি খুঁজে পেতে সাহায্য করছেন।'}
                          </p>
                          <div className="flex justify-center md:justify-end gap-2 mt-3">
                            <a
                              href={`https://${showroom.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
                              aria-label="Website"
                            >
                              <Linkedin className="w-4 h-4" />
                            </a>
                            <a
                              href={showroom.youtube}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
                              aria-label="YouTube"
                            >
                              <Facebook className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${showroom.phone}`}
                              className="w-8 h-8 rounded-full bg-[#D6001C]/10 flex items-center justify-center hover:bg-[#D6001C] hover:text-white transition-colors"
                              aria-label="Phone"
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 4 - Amir Rahman (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Amir Rahman' : 'আমির রহমান',
                          role: language === 'en' ? 'Senior Technician' : 'সিনিয়র টেকনিশিয়ান',
                          title: language === 'en' ? 'Tech Expert' : 'টেক এক্সপার্ট',
                          image:
                            'https://images.pexels.com/photos/36839140/pexels-photo-36839140.png',
                          bio:
                            language === 'en'
                              ? 'Ensuring every vehicle meets our rigorous quality and safety standards.'
                              : 'প্রতিটি গাড়ি আমাদের কঠোর মান এবং নিরাপত্তা মানদণ্ড পূরণ করছে তা নিশ্চিত করছেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>
                {/* Expert 5 - Farzana Shurovi (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Farzana Shurovi' : 'ফারজানা শুরভি',
                          role: language === 'en' ? 'Sales Executive' : 'সেলস এক্সিকিউটিভ',
                          title: language === 'en' ? 'Sales Executive' : 'সেলস এক্সিকিউটিভ',
                          image:
                            'https://images.pexels.com/photos/36833099/pexels-photo-36833099.png',
                          bio:
                            language === 'en'
                              ? 'Delivering exceptional service and helping customers choose the right vehicle.'
                              : 'উত্তম পরিষেবা প্রদান এবং গ্রাহকদের সঠিক গাড়ি বেছে নিতে সাহায্য করছেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 6 - Tanzila Jui (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Tanzila Jui' : 'তানজিলা জুই',
                          role: language === 'en' ? 'Sales Executive' : 'সেলস এক্সিকিউটিভ',
                          title: language === 'en' ? 'Sales Executive' : 'সেলস এক্সিকিউটিভ',
                          image:
                            'https://images.pexels.com/photos/36833100/pexels-photo-36833100.png',
                          bio:
                            language === 'en'
                              ? 'Assisting buyers with a friendly approach and thorough product knowledge.'
                              : 'বন্ধুত্বপূর্ণ পদ্ধতি এবং সম্যক পণ্য জ্ঞানের মাধ্যমে ক্রেতাদের সহায়তা করছেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 7 - Fahim Ruddro (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Fahim Ruddro' : 'ফাহিম রুদ্র',
                          role: language === 'en' ? 'Sales Executive' : 'সেলস এক্সিকিউটিভ',
                          title: language === 'en' ? '💼 Sales Executive' : '💼 সেলস এক্সিকিউটিভ',
                          image:
                            'https://images.pexels.com/photos/36833340/pexels-photo-36833340.png',
                          bio:
                            language === 'en'
                              ? 'Committed to matching customers with the perfect vehicle at the right price.'
                              : 'গ্রাহকদের সঠিক দামে উপযুক্ত গাড়ি নির্বাচন করতে সহায়তা করছেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 8 - Mazfuz Ahmed Shuvo (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Mazfuz Ahmed Shuvo' : 'মাজফুজ আহমেদ শুভ',
                          role: language === 'en' ? 'Accountant' : 'হিসাবরক্ষক',
                          title: language === 'en' ? '📊 Accountant' : '📊 হিসাবরক্ষক',
                          image:
                            'https://images.pexels.com/photos/36833339/pexels-photo-36833339.png',
                          bio:
                            language === 'en'
                              ? 'Maintaining financial records and ensuring operational transparency.'
                              : 'আর্থিক রেকর্ড বজায় রাখা এবং কার্যক্রমের স্বচ্ছতা নিশ্চিত করা।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 9 - Sanoar Rahman (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.9 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Sanoar Rahman' : 'Sanoar Rahman',
                          role: language === 'en' ? 'Engine Expert' : 'ইঞ্জিন এক্সপার্ট',
                          title: language === 'en' ? '🔧 Engine Expert' : '🔧 ইঞ্জিন এক্সপার্ট',
                          image:
                            'https://images.pexels.com/photos/36839138/pexels-photo-36839138.png',
                          bio:
                            language === 'en'
                              ? 'Specialist in engine diagnostics and performance tuning.'
                              : 'ইঞ্জিন ডায়াগনস্টিক এবং পারফরম্যান্স টিউনিংয়ে বিশেষজ্ঞ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 10 - Sakib Hasan (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.0 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Sakib Hasan' : 'Sakib Hasan',
                          role: language === 'en' ? 'Dent Expert' : 'ডেন্ট এক্সপার্ট',
                          title: language === 'en' ? '🛠️ Dent Expert' : '🛠️ ডেন্ট এক্সপার্ট',
                          image:
                            'https://images.pexels.com/photos/36839137/pexels-photo-36839137.png',
                          bio:
                            language === 'en'
                              ? 'Expert in paintless dent removal and bodywork repairs.'
                              : 'পেইন্টলেস ডেন্ট রিমুভাল এবং বডিওয়ার্ক মেরামতে বিশেষজ্ঞ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 11 - Forhad Hosen (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.1 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Forhad Hosen' : 'Forhad Hosen',
                          role: language === 'en' ? 'AC Electric' : 'এসি ইলেকট্রিক',
                          title: language === 'en' ? '❄️ AC Electric' : '❄️ এসি ইলেকট্রিক',
                          image:
                            'https://images.pexels.com/photos/36839139/pexels-photo-36839139.png',
                          bio:
                            language === 'en'
                              ? 'Handles AC electrical systems and cabin climate solutions.'
                              : 'এসি ইলেকট্রিক্যাল সিস্টেম এবং কেবিন ক্লাইমেট সলিউশন দেখাশোনা করেন।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 12 - Shahin (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.2 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Shahin' : 'শাহিন',
                          role: language === 'en' ? 'Dent Expert' : 'ডেন্ট এক্সপার্ট',
                          title: language === 'en' ? '🛠️ Dent Expert' : '🛠️ ডেন্ট এক্সপার্ট',
                          image: '/emp/Shain.webp',
                          bio:
                            language === 'en'
                              ? 'Specialist in dent repair and smooth body restoration.'
                              : 'ডেন্ট রিপেয়ার এবং বডি রিস্টোরেশনে বিশেষজ্ঞ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 13 - Sumon (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.3 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Sumon' : 'সুমন',
                          role: language === 'en' ? 'Dent Expert' : 'ডেন্ট এক্সপার্ট',
                          title: language === 'en' ? '🛠️ Dent Expert' : '🛠️ ডেন্ট এক্সপার্ট',
                          image: '/emp/Sumon.webp',
                          bio:
                            language === 'en'
                              ? 'Focused on precision dent correction and finish quality.'
                              : 'নিখুঁত ডেন্ট কারেকশন এবং ফিনিশ কোয়ালিটিতে দক্ষ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 14 - Sakib (Right) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.4 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row-reverse"
                >
                  <div className="w-full md:w-5/12 md:pl-12 pl-8 sm:pl-12 md:text-left">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Sakib' : 'সাকিব',
                          role: language === 'en' ? 'Engine Expert' : 'ইঞ্জিন এক্সপার্ট',
                          title: language === 'en' ? '🔧 Engine Expert' : '🔧 ইঞ্জিন এক্সপার্ট',
                          image: '/emp/Sakib.webp',
                          bio:
                            language === 'en'
                              ? 'Experienced in engine diagnostics, tuning, and performance checks.'
                              : 'ইঞ্জিন ডায়াগনস্টিক, টিউনিং এবং পারফরম্যান্স চেকে অভিজ্ঞ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>

                {/* Expert 15 - Koushik (Left) */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 1.5 }}
                  className="relative flex items-center mb-6 sm:mb-8 md:flex-row"
                >
                  <div className="w-full md:w-5/12 md:pr-12 md:text-right pl-8 sm:pl-12 md:pl-0">
                    <Suspense fallback={<div className="p-6">Loading team member…</div>}>
                      <TeamCard
                        person={{
                          name: language === 'en' ? 'Koushik' : 'কৌশিক',
                          role: language === 'en' ? 'Electric Expert' : 'ইলেকট্রিক এক্সপার্ট',
                          title:
                            language === 'en' ? '⚡ Electric Expert' : '⚡ ইলেকট্রিক এক্সপার্ট',
                          image: '/emp/Koushik.webp',
                          bio:
                            language === 'en'
                              ? 'Handles electrical diagnostics, wiring, and system reliability.'
                              : 'ইলেকট্রিক্যাল ডায়াগনস্টিক, ওয়্যারিং এবং সিস্টেম নির্ভরযোগ্যতায় দক্ষ।',
                        }}
                        language={language}
                        theme={theme}
                        showroom={showroom}
                      />
                    </Suspense>
                  </div>

                  {/* Timeline Dot */}
                  <div className="absolute left-1 sm:left-2 md:left-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-[#D6001C] rounded-full transform md:-translate-x-1/2 border-2 sm:border-4 border-white dark:border-gray-950 shadow-lg"></div>

                  <div className="hidden md:block w-5/12"></div>
                </motion.div>
              </div>
            </motion.div>

            {/* Why Choose Us CTA */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Card className="relative overflow-hidden bg-gradient-to-r from-primary to-primary/80 p-8 text-center text-primary-foreground md:p-12">
                <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1920')] bg-cover bg-center opacity-10"></div>
                <div className="relative">
                  <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                    {language === 'en'
                      ? 'Ready to Find Your Dream Car?'
                      : 'আপনার স্বপ্নের গাড়ি খুঁজতে প্রস্তুত?'}
                  </h2>
                  <p className="mx-auto mb-8 max-w-3xl text-xl text-primary-foreground/90">
                    {language === 'en'
                      ? 'Browse our inventory online or visit our showroom and service center in Rajshahi.'
                      : 'অনলাইনে আমাদের ইনভেন্টরি দেখুন অথবা রাজশাহীতে আমাদের শোরুম ও সার্ভিস সেন্টারে যান।'}
                  </p>
                  <div className="flex flex-col justify-center gap-4 sm:flex-row">
                    <Link
                      to="/inventory"
                      className="inline-flex items-center justify-center rounded-lg bg-card px-8 py-4 font-semibold text-primary shadow-lg transition-colors hover:bg-muted"
                    >
                      <Car className="mr-2 h-5 w-5" />
                      {language === 'en' ? 'Browse Inventory' : 'ইনভেন্টরি দেখুন'}
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center rounded-lg border-2 border-primary-foreground bg-transparent px-8 py-4 font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
                    >
                      <Phone className="mr-2 h-5 w-5" />
                      {language === 'en' ? 'Contact Us' : 'যোগাযোগ করুন'}
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
        {/* Close main parent div */}
      </div>
      <BrandShowcase3D />
    </>
  );
};

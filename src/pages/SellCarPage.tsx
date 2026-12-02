import { useState, useEffect, useRef } from 'react';
import { Upload, DollarSign, CreditCard, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { supabase } from '../lib/supabase';

export const SellCarPage = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    vehicleBrand: '',
    vehicleModel: '',
    vehicleYear: new Date().getFullYear(),
    mileage: 0,
    condition: 'good',
    description: '',
  });
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message?: string }>({
    type: 'idle',
  });
  const [submitting, setSubmitting] = useState(false);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  // Scroll the error banner into view so validation failures aren't missed after a long scroll
  useEffect(() => {
    if (status.type === 'error') {
      errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot spam protection: if the hidden honeypot field is filled, reject
    const honeypotInput = e.target instanceof HTMLFormElement
      ? e.target.querySelector<HTMLInputElement>('input[name="honeypot"]')
      : null;
    if (honeypotInput && honeypotInput.value.trim()) {
      setStatus({
        type: 'error',
        message: language === 'en' ? 'Submission blocked. Please try again.' : 'জমা বন্ধ। অনুগ্রহ করে আবার চেষ্টা করুন।',
      });
      return;
    }
    if (submitting) return; // guard against double-submit
    setSubmitting(true);
    setStatus({ type: 'idle' });

    try {
      // Client-side validation
      if (
        !formData.customerName.trim() ||
        !formData.customerEmail.trim() ||
        !formData.customerPhone.trim()
      ) {
        setStatus({
          type: 'error',
          message:
            language === 'en'
              ? 'Please fill in all required fields.'
              : 'অনুগ্রহ করে সকল প্রয়োজনীয় ক্ষেত্র পূরণ করুন।',
        });
        return;
      }
      if (!/^01[3-9]\d{8}$/.test(formData.customerPhone)) {
        setStatus({
          type: 'error',
          message:
            language === 'en'
              ? 'Enter a valid Bangladesh mobile number (01XXXXXXXXX).'
              : 'বাংলাদেশের বৈধ মোবাইল নম্বর দিন (01XXXXXXXXX)।',
        });
        return;
      }
      if (formData.vehicleYear < 1990 || formData.vehicleYear > new Date().getFullYear() + 1) {
        setStatus({
          type: 'error',
          message: language === 'en' ? 'Enter a valid vehicle year.' : 'বৈধ গাড়ির বছর দিন।',
        });
        return;
      }
      if (formData.mileage < 0) {
        setStatus({
          type: 'error',
          message:
            language === 'en' ? 'Mileage cannot be negative.' : 'মাইলেজ নেতিবাচক হতে পারে না।',
        });
        return;
      }

      try {
        if (!supabase)
          throw new Error(
            language === 'en' ? 'Supabase not configured' : 'সুপাবেস কনফিগার করা নেই'
          );
        const { error } = await supabase.from('trade_in_requests').insert({
          customer_name: formData.customerName,
          customer_email: formData.customerEmail,
          customer_phone: formData.customerPhone,
          vehicle_brand: formData.vehicleBrand,
          vehicle_model: formData.vehicleModel,
          vehicle_year: formData.vehicleYear,
          mileage: formData.mileage,
          condition: formData.condition,
          description: formData.description,
          status: 'pending',
        });

        if (!error) {
          setStatus({ type: 'success', message: t('common.success') });
          setFormData({
            customerName: '',
            customerEmail: '',
            customerPhone: '',
            vehicleBrand: '',
            vehicleModel: '',
            vehicleYear: new Date().getFullYear(),
            mileage: 0,
            condition: 'good',
            description: '',
          });
        } else {
          setStatus({
            type: 'error',
            message:
              language === 'en'
                ? 'Submission failed. Please try again.'
                : 'জমা দেওয়া ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
          });
        }
      } catch {
        setStatus({
          type: 'error',
          message:
            language === 'en'
              ? 'Submission failed. Please try again later.'
              : 'জমা দেওয়া ব্যর্থ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-background">
      <div className="bg-gradient-hero py-12 sm:py-16">
        <div className="container mx-auto px-3 sm:px-4 md:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-surface-text-primary">
            {t('sell.title')}
          </h1>
          <p className="text-lg sm:text-xl text-surface-text-secondary">{t('sell.subtitle')}</p>
        </div>
      </div>

      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-12">
            {[
              {
                icon: DollarSign,
                title: language === 'en' ? 'Best Price' : 'সেরা মূল্য',
                description:
                  language === 'en'
                    ? 'Get the best value for your vehicle'
                    : 'আপনার গাড়ির জন্য সেরা মূল্য পান',
              },
              {
                icon: Upload,
                title: language === 'en' ? 'Quick Process' : 'দ্রুত প্রক্রিয়া',
                description:
                  language === 'en' ? 'Simple and fast evaluation' : 'সহজ এবং দ্রুত মূল্যায়ন',
              },
              {
                icon: CreditCard,
                title: language === 'en' ? 'Fair Valuation' : 'ন্যায় মূল্যায়ন',
                description:
                  language === 'en' ? 'Get paid immediately' : 'অবিলম্বে অর্থ প্রদান পান',
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="p-4 sm:p-6 text-center border-border dark:border-surface-border dark:bg-surface-glass-light dark:backdrop-blur-sm"
              >
                <feature.icon className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 text-brand-red dark:text-brand-red-light" />
                <h3 className="text-base sm:text-lg font-bold mb-2 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>

          <Card className="p-4 sm:p-6 md:p-8 border-border dark:border-surface-border dark:bg-surface-glass-light dark:backdrop-blur-sm">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">
              {t('sell.valuation')}
            </h2>
            {status.type !== 'idle' && (
              <div
                ref={errorBannerRef}
                role="alert"
                className={`mb-4 p-3 rounded-lg ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/10 text-destructive'}`}
              >
                {status.type === 'success' ? (
                  <CheckCircle size={18} className="inline-block mr-2" />
                ) : (
                  <AlertCircle size={18} className="inline-block mr-2" />
                )}
                {status.message}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="sell-name"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('form.name')} *
                  </label>
                  <input
                    id="sell-name"
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sell-email"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('form.email')} *
                  </label>
                  <input
                    id="sell-email"
                    type="email"
                    required
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sell-phone"
                  className="block text-sm font-medium mb-2 text-foreground"
                >
                  {t('form.phone')} *
                </label>
                <input
                  id="sell-phone"
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="sell-brand"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('filter.brand')} *
                  </label>
                  <input
                    id="sell-brand"
                    type="text"
                    required
                    value={formData.vehicleBrand}
                    onChange={(e) => setFormData({ ...formData, vehicleBrand: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sell-model"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('filter.model')} *
                  </label>
                  <input
                    id="sell-model"
                    type="text"
                    required
                    value={formData.vehicleModel}
                    onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="sm:col-span-2 md:col-span-1">
                  <label
                    htmlFor="sell-year"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('vehicle.year')} *
                  </label>
                  <input
                    id="sell-year"
                    type="number"
                    required
                    value={formData.vehicleYear}
                    onChange={(e) =>
                      setFormData({ ...formData, vehicleYear: parseInt(e.target.value) || 0 })
                    }
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="sell-mileage"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('vehicle.mileage')} (km) *
                  </label>
                  <input
                    id="sell-mileage"
                    type="number"
                    required
                    min="0"
                    value={formData.mileage}
                    onChange={(e) =>
                      setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sell-condition"
                    className="block text-sm font-medium mb-2 text-foreground"
                  >
                    {t('vehicle.condition')} *
                  </label>
                  <select
                    id="sell-condition"
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="excellent">{language === 'en' ? 'Excellent' : 'চমৎকার'}</option>
                    <option value="good">{language === 'en' ? 'Good' : 'ভালো'}</option>
                    <option value="fair">{language === 'en' ? 'Fair' : 'মোটামুটি'}</option>
                    <option value="poor">{language === 'en' ? 'Poor' : 'খারাপ'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sell-description"
                  className="block text-sm font-medium mb-2 text-foreground"
                >
                  {t('form.message')}
                </label>
                <textarea
                  id="sell-description"
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={
                    language === 'en'
                      ? 'Tell us more about your vehicle...'
                      : 'আপনার গাড়ি সম্পর্কে আরও বলুন...'
                  }
                  className="w-full px-3 sm:px-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                ></textarea>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting}
                aria-busy={submitting || undefined}
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin" />
                    {language === 'en' ? 'Submitting…' : 'জমা হচ্ছে…'}
                  </>
                ) : (
                  t('sell.submit')
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

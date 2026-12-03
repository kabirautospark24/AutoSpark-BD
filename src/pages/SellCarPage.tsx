import { useState, useEffect, useRef } from 'react';
import { Upload, DollarSign, CreditCard, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { supabase } from '../lib/supabase';

export const SellCarPage = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    customerName: '', customerEmail: '', customerPhone: '', vehicleBrand: '', vehicleModel: '',
    vehicleYear: new Date().getFullYear(), mileage: 0, condition: 'good', description: '',
  });
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message?: string }>({ type: 'idle' });
  const [submitting, setSubmitting] = useState(false);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (status.type === 'error') errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const honeypotInput = e.target instanceof HTMLFormElement ? e.target.querySelector<HTMLInputElement>('input[name="honeypot"]') : null;
    if (honeypotInput && honeypotInput.value.trim()) { setStatus({ type: 'error', message: language === 'en' ? 'Submission blocked. Please try again.' : '??? ????? ??????? ??? ???? ?????? ?????' }); return; }
    if (submitting) return;
    setSubmitting(true); setStatus({ type: 'idle' });
    try {
      if (!formData.customerName.trim() || !formData.customerEmail.trim() || !formData.customerPhone.trim()) {
        setStatus({ type: 'error', message: language === 'en' ? 'Please fill in all required fields.' : '??????? ??? ??? ??????????? ??????? ???? ?????' }); return;
      }
      if (!/^01[3-9]\d{8}$/.test(formData.customerPhone)) {
        setStatus({ type: 'error', message: language === 'en' ? 'Enter a valid Bangladesh mobile number (01XXXXXXXXX).' : '?????????? ??? ?????? ????? ??? (01XXXXXXXXX)?' }); return;
      }
      if (formData.vehicleYear < 1990 || formData.vehicleYear > new Date().getFullYear() + 1) {
        setStatus({ type: 'error', message: language === 'en' ? 'Enter a valid vehicle year.' : '??? ?????? ??? ????' }); return;
      }
      if (formData.mileage < 0) { setStatus({ type: 'error', message: language === 'en' ? 'Mileage cannot be negative.' : '?????? ???????? ??? ???? ???' }); return; }
      try {
        if (!supabase) throw new Error(language === 'en' ? 'Supabase not configured' : '??????? ??????? ??? ???');
        const { error } = await supabase.from('trade_in_requests').insert({
          customer_name: formData.customerName, customer_email: formData.customerEmail, customer_phone: formData.customerPhone,
          vehicle_brand: formData.vehicleBrand, vehicle_model: formData.vehicleModel, vehicle_year: formData.vehicleYear,
          mileage: formData.mileage, condition: formData.condition, description: formData.description, status: 'pending',
        });
        if (!error) {
          setStatus({ type: 'success', message: t('common.success') });
          setFormData({ customerName: '', customerEmail: '', customerPhone: '', vehicleBrand: '', vehicleModel: '', vehicleYear: new Date().getFullYear(), mileage: 0, condition: 'good', description: '' });
        } else setStatus({ type: 'error', message: language === 'en' ? 'Submission failed. Please try again.' : '??? ?????? ?????? ??????? ??????? ??? ???? ?????? ?????' });
      } catch {
        setStatus({ type: 'error', message: language === 'en' ? 'Submission failed. Please try again later.' : '??? ?????? ?????? ??????? ??????? ??? ???????? ?? ???? ?????? ?????' });
      }
    } finally { setSubmitting(false); }
  };

  const inputClass = 'min-h-[44px] w-full border border-border bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const labelClass = 'mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground';

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container max-w-4xl">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            {t('sell.title')}
          </p>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">{t('sell.title')}</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">{t('sell.subtitle')}</p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container max-w-4xl">
          <div className="mb-12 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
            {[
              { icon: DollarSign, title: language === 'en' ? 'Best Price' : '???? ?????', description: language === 'en' ? 'Get the best value for your vehicle' : '????? ?????? ???? ???? ????? ???' },
              { icon: Upload, title: language === 'en' ? 'Quick Process' : '????? ??????????', description: language === 'en' ? 'Simple and fast evaluation' : '??? ??? ????? ?????????' },
              { icon: CreditCard, title: language === 'en' ? 'Fair Valuation' : '?????? ?????????', description: language === 'en' ? 'Get paid immediately' : '???????? ???? ?????? ???' },
            ].map((feature, index) => (
              <div key={index} className="bg-card p-6 text-center sm:p-8">
                <feature.icon className="mx-auto mb-4 h-8 w-8 text-primary" />
                <h3 className="font-display text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="border border-border bg-card">
            <div className="border-b border-border px-6 py-5 sm:px-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{t('sell.valuation')}</p>
            </div>
            {status.type !== 'idle' && (
              <div ref={errorBannerRef} role="alert" className={`mx-6 mt-6 flex items-start gap-2 border p-4 text-sm sm:mx-8 ${status.type === 'success' ? 'border-primary/30 bg-primary/5 text-primary' : 'border-destructive/40 bg-destructive/10 text-destructive'}`}>
                {status.type === 'success' ? <CheckCircle size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
                <span>{status.message}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div><label htmlFor="sell-name" className={labelClass}>{t('form.name')} *</label><input id="sell-name" type="text" required value={formData.customerName} onChange={(e) => setFormData({ ...formData, customerName: e.target.value })} className={inputClass} /></div>
                <div><label htmlFor="sell-email" className={labelClass}>{t('form.email')} *</label><input id="sell-email" type="email" required value={formData.customerEmail} onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })} className={inputClass} /></div>
              </div>
              <div><label htmlFor="sell-phone" className={labelClass}>{t('form.phone')} *</label><input id="sell-phone" type="tel" required value={formData.customerPhone} onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })} placeholder="01XXXXXXXXX" className={inputClass} /></div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                <div><label htmlFor="sell-brand" className={labelClass}>{t('filter.brand')} *</label><input id="sell-brand" type="text" required value={formData.vehicleBrand} onChange={(e) => setFormData({ ...formData, vehicleBrand: e.target.value })} className={inputClass} /></div>
                <div><label htmlFor="sell-model" className={labelClass}>{t('filter.model')} *</label><input id="sell-model" type="text" required value={formData.vehicleModel} onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })} className={inputClass} /></div>
                <div className="sm:col-span-2 md:col-span-1"><label htmlFor="sell-year" className={labelClass}>{t('vehicle.year')} *</label><input id="sell-year" type="number" required value={formData.vehicleYear} onChange={(e) => setFormData({ ...formData, vehicleYear: parseInt(e.target.value) || 0 })} min="1990" max={new Date().getFullYear() + 1} className={inputClass} /></div>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div><label htmlFor="sell-mileage" className={labelClass}>{t('vehicle.mileage')} (km) *</label><input id="sell-mileage" type="number" required min="0" value={formData.mileage} onChange={(e) => setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })} className={inputClass} /></div>
                <div><label htmlFor="sell-condition" className={labelClass}>{t('vehicle.condition')} *</label>
                  <select id="sell-condition" value={formData.condition} onChange={(e) => setFormData({ ...formData, condition: e.target.value })} className={inputClass}>
                    <option value="excellent">{language === 'en' ? 'Excellent' : '??????'}</option>
                    <option value="good">{language === 'en' ? 'Good' : '????'}</option>
                    <option value="fair">{language === 'en' ? 'Fair' : '????????'}</option>
                    <option value="poor">{language === 'en' ? 'Poor' : '?????'}</option>
                  </select>
                </div>
              </div>
              <div><label htmlFor="sell-description" className={labelClass}>{t('form.message')}</label><textarea id="sell-description" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={language === 'en' ? 'Tell us more about your vehicle...' : '????? ????? ???????? ??? ????...'} className={inputClass} /></div>
              <input id="honeypot" name="honeypot" type="text" className="absolute left-[-1000px] h-1 w-1 opacity-0 pointer-events-none" aria-hidden="true" defaultValue="" />
              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting} aria-busy={submitting || undefined}>
                {submitting ? <><Loader2 className="animate-spin" />{language === 'en' ? 'Submitting…' : '??? ?????…'}</> : t('sell.submit')}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

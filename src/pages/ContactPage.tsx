import { MapPin, Phone, Mail } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export const ContactPage = () => {
  const { t, language } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message?: string }>({ type: 'idle' });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: 'idle' });
    const honeypotInput = e.target instanceof HTMLFormElement ? e.target.querySelector<HTMLInputElement>('input[name="honeypot"]') : null;
    if (honeypotInput && honeypotInput.value.trim()) { setStatus({ type: 'error', message: language === 'en' ? 'Submission blocked. Please try again.' : '??? ????? ??????? ??? ???? ?????? ?????' }); return; }
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setStatus({ type: 'error', message: language === 'en' ? 'Please fill in all required fields.' : '??????? ??? ??? ??????????? ??????? ???? ?????' }); return;
    }
    setSubmitting(true);
    try {
      if (!supabase) throw new Error(language === 'en' ? 'Supabase not configured' : '??????? ??????? ??? ???');
      const { error } = await supabase.from('service_appointments').insert([{ customer_name: name, phone, notes: `${email}: ${message}`, service_type: 'general_inquiry', preferred_date: new Date().toISOString().slice(0, 10) }]);
      if (error) { setStatus({ type: 'error', message: language === 'en' ? 'Could not send your message. Please try again.' : '????? ?????? ?????? ??????? ??????? ??? ???? ?????? ?????' }); return; }
      setStatus({ type: 'success', message: language === 'en' ? 'Thanks, we received your message.' : '???????, ???? ????? ?????? ????????' });
      try { (await import('../lib/analytics')).trackEvent('contact_submitted', { name, email }); } catch { /* non-critical */ }
      setName(''); setEmail(''); setPhone(''); setMessage('');
    } catch (err) {
      console.warn('Could not send the message:', err);
      setStatus({ type: 'error', message: language === 'en' ? 'Submission failed. Please try again later.' : '??? ?????? ?????? ??????? ??????? ??? ???????? ?? ???? ?????? ?????' });
    } finally { setSubmitting(false); }
  };

  const inputClass = 'min-h-[44px] w-full border border-border bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const labelClass = 'mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground';

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            {t('nav.contact')}
          </p>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">{t('contact.title')}</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
            {language === 'en' ? 'Visit our showroom or get in touch with us' : '?????? ????? ???????? ???? ?? ?????? ???? ??????? ????'}
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container">
          <div className="mb-16 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-card p-6 sm:p-8">
              <MapPin className="mb-4 h-6 w-6 text-primary" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">AutoSpark</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">Station Road, Near Shuvo Petroleum, Sheroil, Ghoramara, Boalia Rajshahi, Rajshahi, Bangladesh, 6207</p>
              <p className="mt-2 text-xs text-muted-foreground">Rajshahi, Rajshahi Division, Bangladesh</p>
            </div>
            <div className="bg-card p-6 sm:p-8">
              <MapPin className="mb-4 h-6 w-6 text-primary" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Auto Spark Service Center</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">Meherchandi, West Side of School Mor, Rajshahi, Rajshahi, Bangladesh, 6202</p>
              <p className="mt-2 text-xs text-muted-foreground">Rajshahi, Rajshahi Division, Bangladesh</p>
            </div>
            <div className="bg-card p-6 sm:p-8">
              <Phone className="mb-4 h-6 w-6 text-primary" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{language === 'en' ? 'Call Us' : '?? ????'}</p>
              <div className="mt-3 flex flex-col gap-2">
                <a href="tel:+8801760401605" className="text-sm font-medium text-foreground transition-colors hover:text-primary">{language === 'en' ? 'Showroom' : '?????'}: +880 1760-401605</a>
                <a href="tel:+8801321233670" className="text-sm font-medium text-foreground transition-colors hover:text-primary">{language === 'en' ? 'Service Center' : '??????? ???????'}: +880 1321-233670</a>
              </div>
              <div className="mt-6 border-t border-border pt-6">
                <Mail className="mb-3 h-5 w-5 text-primary" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{language === 'en' ? 'Email Us' : '????? ????'}</p>
                <div className="mt-3 flex flex-col gap-2">
                  <a href="mailto:autosparkbd@gmail.com" className="break-all text-sm font-medium text-foreground transition-colors hover:text-primary">{language === 'en' ? 'Showroom' : '?????'}: autosparkbd@gmail.com</a>
                  <a href="mailto:autosparkbd@gmail.com" className="break-all text-sm font-medium text-foreground transition-colors hover:text-primary">{language === 'en' ? 'Service Center' : '??????? ???????'}: autosparkbd@gmail.com</a>
                </div>
              </div>
            </div>
            <div className="bg-card p-6 sm:p-8">
              <MapPin className="mb-4 h-6 w-6 text-primary" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{language === 'en' ? 'Japan Office' : 'জাপান অফিস'}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground">Mie-ken, Mie-gun, Kawagoe-cho, Kitafukushaki 08-12</p>
              <p className="mt-2 text-xs text-muted-foreground">Japan 221-12024</p>
              <a href="mailto:rt.co.ltd.as@gmail.com" className="mt-3 inline-flex items-center gap-2 break-all text-sm font-medium text-foreground transition-colors hover:text-primary">
                <Mail className="h-4 w-4 text-primary" aria-hidden />
                rt.co.ltd.as@gmail.com
              </a>
            </div>
          </div>

          <div className="mx-auto max-w-2xl border border-border bg-card">
            <div className="border-b border-border px-6 py-5 sm:px-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{language === 'en' ? 'Send us a Message' : '?????? ???? ?????? ?????'}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
              {status.type !== 'idle' && (
                <div role="alert" className={`border p-4 text-sm ${status.type === 'success' ? 'border-primary/30 bg-primary/5 text-primary' : 'border-destructive/40 bg-destructive/10 text-destructive'}`}>{status.message}</div>
              )}
              <div><label htmlFor="contact-name" className={labelClass}>{t('form.name')} *</label><input id="contact-name" name="name" value={name} onChange={(e) => setName(e.target.value)} type="text" required aria-required="true" className={inputClass} /></div>
              <div><label htmlFor="contact-email" className={labelClass}>{t('form.email')} *</label><input id="contact-email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required aria-required="true" className={inputClass} /></div>
              <div><label htmlFor="contact-phone" className={labelClass}>{t('form.phone')} *</label><input id="contact-phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" required aria-required="true" placeholder="01XXXXXXXXX" className={inputClass} /></div>
              <div>
                <label htmlFor="contact-message" className={labelClass}>{t('form.message')} *</label>
                <textarea id="contact-message" name="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} required aria-required="true" className={inputClass} />
                <input id="honeypot" name="honeypot" type="text" className="absolute left-[-1000px] h-1 w-1 opacity-0 pointer-events-none" aria-hidden="true" defaultValue="" />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>{submitting ? (language === 'en' ? 'Sending�' : '?????? ?????�') : t('form.send')}</Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

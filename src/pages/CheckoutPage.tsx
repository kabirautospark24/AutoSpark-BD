import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { bdDistricts, bdThanas } from '../data/bd-locations';
import { useCart } from '../contexts/CartContext';
import { appwritePaymentApi } from '../services/appwritePaymentApi';

const phoneRegex = new RegExp(/^01[3-9]\d{8}$/);

const billingSchema = z.object({
  customer_name: z.string().min(2, { message: 'Full name is required' }),
  mobile: z.string().regex(phoneRegex, { message: 'Must be a valid 11-digit BD number' }),
  district: z.string().min(1, { message: 'District is required' }),
  thana: z.string().min(1, { message: 'Thana is required' }),
  address: z.string().min(5, { message: 'Full address is required' }),
});

type BillingFormInputs = z.infer<typeof billingSchema>;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cartItems, cartTotal } = useCart();
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [thanas, setThanas] = useState<{ id: string; name: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, control, watch, resetField, formState: { errors } } = useForm<BillingFormInputs>({
    resolver: zodResolver(billingSchema),
    defaultValues: { customer_name: '', mobile: '', district: '', thana: '', address: '' },
  });

  const districtValue = watch('district');

  useEffect(() => {
    if (districtValue) {
      setSelectedDistrict(districtValue);
      setThanas(bdThanas[districtValue] || []);
      resetField('thana');
    } else {
      setSelectedDistrict('');
      setThanas([]);
    }
  }, [districtValue, resetField]);

  const onSubmit = async (data: BillingFormInputs) => {
    setIsSubmitting(true);
    setError(null);
    if (!cartItems || cartItems.length === 0) {
      setError('Your cart is empty. Please add items before proceeding to payment.');
      setIsSubmitting(false);
      return;
    }
    try {
      const normalizedCart = cartItems.map((item) => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity }));
      const { redirectUrl } = await appwritePaymentApi.initiatePayment({
        customer_name: data.customer_name, mobile: data.mobile, address: data.address, thana: data.thana, district: data.district,
        total_amount: cartTotal, cart_items: JSON.stringify(normalizedCart), cart: normalizedCart,
      });
      window.location.href = redirectUrl;
    } catch (caughtError) {
      setIsSubmitting(false);
      let errorMessage = caughtError instanceof Error ? caughtError.message : 'Payment initialization failed';
      if (errorMessage.includes('Unexpected token')) errorMessage = 'Payment server returned invalid response. Please try again in a few moments.';
      else if (errorMessage.includes('temporarily unavailable') || errorMessage.includes('paused')) errorMessage = 'The payment service is temporarily unavailable. Please contact support or try again later.';
      else if (errorMessage.includes('timeout') || errorMessage.includes('ECONNREFUSED')) errorMessage = 'Connection error. Please check your internet connection and try again.';
      else if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) errorMessage = 'Authentication error. Please refresh the page and try again.';
      else if (errorMessage.includes('400') || errorMessage.includes('Missing required fields')) errorMessage = 'Please fill in all required fields correctly.';
      setError(errorMessage);
    }
  };

  const fieldClass = (hasError?: boolean) =>
    `min-h-[44px] w-full border bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground outline-none transition-colors ${hasError ? 'border-destructive ring-1 ring-destructive/20' : 'border-border focus:border-primary'}`;
  const labelClass = 'text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground';

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container max-w-3xl">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            Checkout
          </p>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">
            Shipping & billing.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
            Confirm your details to complete the order securely.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container max-w-3xl">
          <div className="border border-border bg-card">
            <div className="border-b border-border px-6 py-5 sm:px-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Order details</p>
            </div>

            {error && (
              <div role="alert" className="mx-6 mt-6 border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive sm:mx-8">
                {error}
              </div>
            )}
            {(!cartItems || cartItems.length === 0) && (
              <div role="status" className="mx-6 mt-6 border border-border bg-muted/30 p-4 text-center text-sm text-muted-foreground sm:mx-8">
                Your cart is empty.{' '}
                <button type="button" onClick={() => navigate('/accessories')} className="text-primary underline underline-offset-4">Browse accessories</button>
              </div>
            )}
            {cartItems.length > 0 && (
              <ul aria-label="Order summary" className="mx-6 mt-6 divide-y divide-border border-y border-border text-sm sm:mx-8">
                {cartItems.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 py-3">
                    <span className="text-foreground">{item.name} × {item.quantity}</span>
                    <span className="font-medium text-foreground">?{(item.price * item.quantity).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="customer_name" className={labelClass}>Full Name</label>
                  <input id="customer_name" {...register('customer_name')} placeholder="e.g. Farhan Kabir" aria-invalid={errors.customer_name ? true : undefined}
                    className={fieldClass(!!errors.customer_name)} />
                  {errors.customer_name && <p role="alert" className="text-xs text-destructive">{errors.customer_name.message}</p>}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="mobile" className={labelClass}>Mobile</label>
                    <input id="mobile" type="tel" {...register('mobile')} placeholder="017XXXXXXXX" aria-invalid={errors.mobile ? true : undefined}
                      className={fieldClass(!!errors.mobile)} />
                    {errors.mobile && <p role="alert" className="text-xs text-destructive">{errors.mobile.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="district" className={labelClass}>District</label>
                    <Controller name="district" control={control} render={({ field }) => (
                      <select id="district" {...field} aria-invalid={errors.district ? true : undefined} className={fieldClass(!!errors.district)}>
                        <option value="">Select District</option>
                        {bdDistricts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    )} />
                    {errors.district && <p role="alert" className="text-xs text-destructive">{errors.district.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="thana" className={labelClass}>Thana / Area</label>
                  <Controller name="thana" control={control} render={({ field }) => (
                    <select id="thana" {...field} disabled={!selectedDistrict} aria-invalid={errors.thana ? true : undefined}
                      className={`${fieldClass(!!errors.thana)} disabled:opacity-50`}>
                      <option value="">Select Thana</option>
                      {thanas.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </select>
                  )} />
                  {errors.thana && <p role="alert" className="text-xs text-destructive">{errors.thana.message}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor="address" className={labelClass}>Street Address</label>
                  <textarea id="address" rows={3} {...register('address')} placeholder="House number, street name, etc." aria-invalid={errors.address ? true : undefined}
                    className={fieldClass(!!errors.address)} />
                  {errors.address && <p role="alert" className="text-xs text-destructive">{errors.address.message}</p>}
                </div>
              </div>

              <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-border pt-8 sm:flex-row">
                <div className="text-center sm:text-left">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Total Payable</p>
                  <p className="mt-1 font-display text-2xl font-bold tracking-tight text-primary">{cartTotal.toLocaleString()} BDT</p>
                </div>
                <div className="flex w-full gap-3 sm:w-auto">
                  <button type="button" onClick={() => navigate('/cart')} disabled={isSubmitting}
                    className="min-h-[44px] flex-1 border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none">
                    Cancel
                  </button>
                  <button type="submit" disabled={isSubmitting || cartItems.length === 0} aria-busy={isSubmitting || undefined}
                    className="min-h-[44px] flex-1 bg-primary px-8 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 sm:flex-none">
                    {isSubmitting ? 'Redirecting to payment…' : 'Pay Now'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CheckoutPage;

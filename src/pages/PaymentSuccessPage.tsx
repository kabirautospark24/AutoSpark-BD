import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Home, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { appwritePaymentApi } from '../services/appwritePaymentApi';

const SUCCESS_STATES = new Set(['VALIDATED', 'COMPLETE', 'COMPLETED', 'PAID', 'SUCCESS']);

export const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>('PENDING');
  const [isValidated, setIsValidated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let attempts = 0;
    const maxAttempts = 20;
    const tranId = searchParams.get('tran_id');
    setTransactionId(tranId);

    if (!tranId) {
      setError('Missing transaction ID. Please contact support with your payment details.');
      return;
    }

    const pollStatus = async () => {
      let confirmed = false;
      while (isMounted && attempts < maxAttempts) {
        attempts += 1;
        try {
          const statusResponse = await appwritePaymentApi.getPaymentStatus(tranId);
          const status = (
            statusResponse.status ||
            statusResponse.payment_status ||
            statusResponse.data?.status ||
            'PENDING'
          )
            .toString()
            .toUpperCase();
          if (!isMounted) return;
          setPaymentStatus(status);
          if (SUCCESS_STATES.has(status)) {
            setIsValidated(true);
            clearCart();
            confirmed = true;
            return;
          }
          if (status === 'FAILED' || status === 'CANCELLED') {
            setError(`Payment status is ${status}. Please retry checkout.`);
            return;
          }
        } catch (err) {
          if (!isMounted) return;
          console.warn('Could not read the payment status:', err);
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      if (isMounted && !confirmed) {
        setError('Payment verification is taking longer than expected. Please check again in a moment.');
      }
    };

    pollStatus();
    return () => {
      isMounted = false;
    };
  }, [searchParams, clearCart]);

  useEffect(() => {
    if (!isValidated) return;
    const timer = setTimeout(() => {
      const tranIdQuery = transactionId ? `?tran_id=${encodeURIComponent(transactionId)}` : '';
      navigate(`/thank-you${tranIdQuery}`, { replace: true });
    }, 5000);
    return () => clearTimeout(timer);
  }, [isValidated, transactionId, navigate]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container max-w-3xl">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            Payment
          </p>
          <div className="flex items-center gap-4">
            {isValidated ? (
              <CheckCircle className="h-10 w-10 text-primary" aria-hidden="true" />
            ) : (
              <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden="true" />
            )}
            <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">
              {isValidated ? 'Payment successful.' : 'Verifying payment.'}
            </h1>
          </div>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
            {isValidated
              ? 'Thank you for your purchase. Your payment has been verified.'
              : 'We are verifying your payment with the gateway. This may take a moment.'}
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container max-w-3xl">
          {error && (
            <div role="alert" className="mb-6 border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
            <div className="bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Verification status</p>
              <p className={`mt-2 text-sm font-semibold ${isValidated ? 'text-primary' : 'text-foreground'}`}>
                {isValidated ? 'Verified' : paymentStatus}
              </p>
            </div>
            <div className="bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Transaction ID</p>
              <p className="mt-2 break-all font-mono text-sm text-foreground">{transactionId || '—'}</p>
            </div>
          </div>

          <div className="mt-8 border-y border-border divide-y divide-border">
            {[
              'Payment verification is handled server-side only.',
              'Your order moves forward after verified status.',
              'Contact support if status remains pending for long.',
            ].map((item, i) => (
              <div key={item} className="flex gap-5 py-5">
                <span className="text-[11px] font-semibold tracking-[0.24em] text-primary dark:text-brand-red-light">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-sm leading-relaxed text-foreground">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate('/accessories')}
              className="inline-flex h-12 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Continue Shopping
            </button>
            <button
              onClick={() => navigate('/')}
              className="inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {isValidated ? 'Redirecting to Thank You page in 5 seconds…' : 'Waiting for payment validation…'}
          </p>
        </div>
      </section>
    </div>
  );
};

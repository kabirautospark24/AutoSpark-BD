import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

const PaymentCancelPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [transactionId] = useState<string | null>(() => searchParams.get('tran_id'));

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container max-w-3xl">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            Payment
          </p>
          <div className="flex items-center gap-4">
            <AlertCircle className="h-10 w-10 text-primary" aria-hidden="true" />
            <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">
              Payment cancelled.
            </h1>
          </div>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
            You have cancelled the payment. Your cart items are still saved.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container max-w-3xl">
          {transactionId && (
            <div className="mb-8 border border-border bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Transaction ID</p>
              <p className="mt-2 break-all font-mono text-sm text-foreground">{transactionId}</p>
            </div>
          )}

          <div className="border-y border-border divide-y divide-border">
            {[
              'Your cart items remain available.',
              'No charges have been made.',
              'You can review and try again.',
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
              onClick={() => navigate('/checkout')}
              className="inline-flex h-12 items-center justify-center bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Continue to Payment
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="inline-flex h-12 items-center justify-center border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Review Your Cart
            </button>
            <button
              onClick={() => navigate('/')}
              className="inline-flex h-12 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PaymentCancelPage;

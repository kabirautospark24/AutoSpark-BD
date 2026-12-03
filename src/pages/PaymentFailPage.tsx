import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AlertTriangle, Home, XCircle } from 'lucide-react';

const PaymentFailPage = () => {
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
            <XCircle className="h-10 w-10 text-primary" aria-hidden="true" />
            <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">
              Payment failed.
            </h1>
          </div>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
            Unfortunately, your payment could not be processed. Your cart is still saved.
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

          <div className="border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
              <div>
                <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">What happened?</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Your payment was declined by the payment gateway. Please verify your payment details and try again.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-y border-border divide-y divide-border">
            {[
              'Check your payment card details.',
              'Ensure sufficient balance.',
              'Try a different payment method.',
              'Contact your bank if problem persists.',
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
              Try Payment Again
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="inline-flex h-12 items-center justify-center border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Back to Cart
            </button>
            <button
              onClick={() => navigate('/')}
              className="inline-flex h-12 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </button>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Need help? <Link to="/contact" className="text-primary underline underline-offset-4">Contact our support team</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default PaymentFailPage;

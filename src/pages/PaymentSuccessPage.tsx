import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Home, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { appwritePaymentApi } from '../services/appwritePaymentApi';
import { AUCTION_REPORT_RETURN_KEY, reportPath } from '../lib/auction';

const SUCCESS_STATES = new Set(['VALIDATED', 'COMPLETE', 'COMPLETED', 'PAID', 'SUCCESS']);

type AuctionReturn = { reportRef: string; tranId: string };

/** The auction purchase form stores its return details before leaving for the gateway. */
function readAuctionReturn(): AuctionReturn | null {
  try {
    const raw = sessionStorage.getItem(AUCTION_REPORT_RETURN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuctionReturn> | null;
    if (
      parsed &&
      typeof parsed.reportRef === 'string' &&
      parsed.reportRef.length > 0 &&
      typeof parsed.tranId === 'string' &&
      parsed.tranId.length > 0
    ) {
      return { reportRef: parsed.reportRef, tranId: parsed.tranId };
    }
  } catch {
    /* sessionStorage may be unavailable: fall back to the generic thank-you flow */
  }
  return null;
}

function clearAuctionReturn() {
  try {
    sessionStorage.removeItem(AUCTION_REPORT_RETURN_KEY);
  } catch {
    /* ignore */
  }
}

export const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>('PENDING');
  const [isValidated, setIsValidated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auctionReturn, setAuctionReturn] = useState<AuctionReturn | null>(null);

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

    // Only treat this as an auction purchase when the stored transaction is the
    // one the gateway sent back, so a stale value cannot hijack another order.
    const stored = readAuctionReturn();
    if (stored && stored.tranId === tranId) {
      setAuctionReturn(stored);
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
        setError(
          'Payment verification is taking longer than expected. Please check again in a moment.'
        );
      }
    };

    pollStatus();
    return () => {
      isMounted = false;
    };
  }, [searchParams, clearCart]);

  useEffect(() => {
    if (!isValidated) return;

    // Auction report: go straight to the private report and let it poll until
    // the server has unlocked it. The stored return details are single-use.
    if (auctionReturn && auctionReturn.tranId === transactionId) {
      clearAuctionReturn();
      const timer = setTimeout(() => {
        navigate(`${reportPath(auctionReturn.reportRef)}?paid=1`, { replace: true });
      }, 1200);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      const tranIdQuery = transactionId ? `?tran_id=${encodeURIComponent(transactionId)}` : '';
      navigate(`/thank-you${tranIdQuery}`, { replace: true });
    }, 5000);
    return () => clearTimeout(timer);
  }, [isValidated, transactionId, navigate, auctionReturn]);

  const isAuctionReport = Boolean(auctionReturn);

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
              ? isAuctionReport
                ? 'Thank you. Your auction report is now unlocked and we are opening it for you.'
                : 'Thank you for your purchase. Your payment has been verified.'
              : 'We are verifying your payment with the gateway. This may take a moment.'}
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container max-w-3xl">
          {error && (
            <div
              role="alert"
              className="mb-6 border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
            <div className="bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Verification status
              </p>
              <p
                className={`mt-2 text-sm font-semibold ${
                  isValidated ? 'text-primary' : 'text-foreground'
                }`}
              >
                {isValidated ? 'Verified' : paymentStatus}
              </p>
            </div>
            <div className="bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Transaction ID
              </p>
              <p className="mt-2 break-all font-mono text-sm text-foreground">
                {transactionId || '-'}
              </p>
            </div>
          </div>

          <div className="mt-8 border-y border-border divide-y divide-border">
            {[
              'Payment verification is handled server-side only.',
              isAuctionReport
                ? 'Your private auction report unlocks automatically after verification.'
                : 'Your order moves forward after verified status.',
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
            {isAuctionReport && isValidated ? (
              <button
                onClick={() =>
                  auctionReturn &&
                  navigate(`${reportPath(auctionReturn.reportRef)}?paid=1`, { replace: true })
                }
                className="inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                Open my report
              </button>
            ) : (
              <button
                onClick={() => navigate('/accessories')}
                className="inline-flex h-12 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Continue Shopping
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="inline-flex h-12 items-center justify-center gap-2 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            {isValidated
              ? isAuctionReport
                ? 'Opening your auction report...'
                : 'Redirecting to Thank You page in 5 seconds...'
              : 'Waiting for payment validation...'}
          </p>
        </div>
      </section>
    </div>
  );
};

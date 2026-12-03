import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { ArrowRight, Lock, Minus, Plus, ShoppingBag, ShoppingCart, Tag, Trash2 } from 'lucide-react';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [shippingCost, setShippingCost] = useState(100);
  const [shippingMethod, setShippingMethod] = useState<'dhaka' | 'outside'>('dhaka');

  const FREE_SHIPPING_THRESHOLD = 2000;
  const translations = {
    en: {
      cart: 'Shopping Cart', emptyCart: 'Your cart is empty', emptyCartDesc: 'Add some products to get started',
      continueShop: 'Continue Shopping', product: 'Product', price: 'Price', quantity: 'Quantity', total: 'Total',
      remove: 'Remove', checkout: 'Proceed to Checkout', orderSummary: 'Order Summary', subtotal: 'Subtotal',
      shipping: 'Shipping', discount: 'Discount', grandTotal: 'Grand Total', dhakaShipping: 'Inside Dhaka (2-3 days)',
      outsideShipping: 'Outside Dhaka (5-7 days)', couponCode: 'Coupon Code', applyCoupon: 'Apply',
      secureBadge: 'Secure Checkout', freeShipping: 'Free Shipping', removeItem: 'Remove Item',
    },
    bn: {
      cart: '???? ?????', emptyCart: '????? ????? ????', emptyCartDesc: '???? ???? ???? ???? ??? ????',
      continueShop: '???????? ??????? ???', product: '????', price: '?????', quantity: '??????', total: '???',
      remove: '?????? ????', checkout: '?????? ? ?????? ???', orderSummary: '?????? ??????????', subtotal: '?????',
      shipping: '?????', discount: '????', grandTotal: '????????? ?????', dhakaShipping: '????? ????? (?-? ???)',
      outsideShipping: '????? ????? (?-? ???)', couponCode: '???? ???', applyCoupon: '??????? ????',
      secureBadge: '?????? ??????', freeShipping: '?????????? ?????', removeItem: '????? ????',
    },
  };
  const t = (key: keyof typeof translations.en) => (language === 'en' ? translations.en[key] : translations.bn[key]);

  useEffect(() => {
    setShippingCost(cartTotal - couponDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : shippingMethod === 'dhaka' ? 100 : 200);
  }, [shippingMethod, cartTotal, couponDiscount]);

  const handleApplyCoupon = (coupon: string) => {
    const code = coupon.trim().toUpperCase();
    const coupons: { [key: string]: number } = { WELCOME10: 0.1, SAVE15: 0.15, SUMMER20: 0.2, GIFT50: 50 };
    if (!code) { setCouponError('Enter a coupon code.'); return; }
    if (appliedCoupon === code && couponDiscount > 0) { setCouponError('Coupon already applied.'); return; }
    if (coupons[code]) {
      const discountValue = coupons[code] < 1 ? cartTotal * coupons[code] : coupons[code];
      setCouponDiscount(discountValue); setAppliedCoupon(code); setCouponError('');
    } else setCouponError(`"${code}" is not a valid coupon.`);
  };

  const handleRemoveCoupon = () => { setAppliedCoupon(''); setCouponInput(''); setCouponDiscount(0); setCouponError(''); };
  const subtotal = cartTotal;
  const discount = couponDiscount;
  const shipping = cartItems.length > 0 ? shippingCost : 0;
  const grandTotal = Math.max(0, subtotal - discount + shipping);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            Cart
          </p>
          <div className="flex items-center gap-4">
            <ShoppingCart className="h-8 w-8 text-primary" aria-hidden="true" />
            <h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.05em] text-white">{t('cart')}</h1>
          </div>
          <p className="mt-6 text-sm text-white/60">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in cart</p>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container">
          {cartItems.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-border bg-card p-12 text-center sm:p-16">
              <ShoppingBag size={56} className="mx-auto mb-4 text-muted-foreground" />
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">{t('emptyCart')}</h2>
              <p className="mt-3 text-muted-foreground">{t('emptyCartDesc')}</p>
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => navigate('/accessories')}
                className="mt-8 inline-flex h-12 items-center gap-2 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                {t('continueShop')} <ArrowRight size={16} />
              </motion.button>
            </motion.div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
              <div className="lg:col-span-2">
                <div className="border border-border bg-card">
                  <div className="hidden grid-cols-4 gap-4 border-b border-border px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground md:grid">
                    <div>{t('product')}</div><div className="text-center">{t('price')}</div><div className="text-center">{t('quantity')}</div><div className="text-right">{t('total')}</div>
                  </div>
                  <div className="divide-y divide-border">
                    <AnimatePresence>
                      {cartItems.map((item, index) => (
                        <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ delay: index * 0.04 }}
                          className="p-4 transition-colors hover:bg-muted/30 md:p-6">
                          <div className="grid items-center gap-4 md:grid-cols-4">
                            <div className="flex gap-4 md:col-span-1">
                              <img src={item.image || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100'} alt={item.name} className="h-16 w-16 object-cover bg-muted" />
                              <div>
                                <p className="line-clamp-2 font-medium text-foreground">{item.name}</p>
                                <p className="mt-1 text-[11px] tracking-[0.1em] text-muted-foreground">SKU: {item.id.slice(0, 8).toUpperCase()}</p>
                              </div>
                            </div>
                            <div className="text-left md:text-center">
                              <p className="font-medium text-foreground">?{item.price.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground md:hidden">{t('price')}</p>
                            </div>
                            <div className="flex md:justify-center">
                              <div className="flex items-center border border-border">
                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={language === 'bn' ? '?????? ????' : 'Decrease quantity'}
                                  className="flex min-h-[44px] min-w-[44px] items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><Minus size={16} /></button>
                                <span className="w-12 text-center font-medium text-foreground">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={language === 'bn' ? '?????? ??????' : 'Increase quantity'}
                                  className="flex min-h-[44px] min-w-[44px] items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><Plus size={16} /></button>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-4 md:justify-end">
                              <p className="font-display text-lg font-semibold text-foreground">?{(item.price * item.quantity).toLocaleString()}</p>
                              <button onClick={() => removeFromCart(item.id)} title={t('removeItem')} aria-label={t('removeItem')}
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-border text-muted-foreground transition-colors hover:border-destructive hover:text-destructive">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                  {cartItems.length > 0 && (
                    <div className="border-t border-border p-4 md:p-6">
                      <button onClick={clearCart} className="w-full border border-border py-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-destructive hover:text-destructive">
                        Clear Cart
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="border border-border bg-card p-6 lg:sticky lg:top-28">
                  <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{t('orderSummary')}</p>

                  <div className="mb-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t('shipping')}</p>
                    <div className="space-y-2">
                      {[{ id: 'dhaka' as const, label: t('dhakaShipping'), cost: 100 }, { id: 'outside' as const, label: t('outsideShipping'), cost: 200 }].map((method) => (
                        <label key={method.id} className={`flex cursor-pointer items-center border p-3 transition-colors ${shippingMethod === method.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                          <input type="radio" name="shipping" value={method.id} checked={shippingMethod === method.id} onChange={(e) => setShippingMethod(e.target.value as 'dhaka' | 'outside')} className="mr-3 accent-[hsl(var(--primary))]" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{method.label}</p>
                            <p className="text-xs text-muted-foreground">?{method.cost}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="mb-6 border-b border-border pb-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t('couponCode')}</p>
                    <div className="flex gap-2">
                      <input type="text" placeholder="e.g., WELCOME10" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="min-h-[44px] flex-1 border border-border bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                      <button onClick={() => handleApplyCoupon(couponInput)} aria-label={t('applyCoupon')}
                        className="min-h-[44px] min-w-[44px] bg-primary px-4 text-primary-foreground transition-colors hover:bg-primary/90"><Tag size={16} /></button>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">Try: WELCOME10, SAVE15, SUMMER20 · Free shipping over ?2,000</p>
                    {couponError && <p role="alert" className="mt-2 text-xs text-destructive">{couponError}</p>}
                    {appliedCoupon && couponDiscount > 0 && !couponError && (
                      <div className="mt-2 flex items-center gap-2 text-xs">
                        <span className="border border-primary/30 bg-primary/5 px-2 py-1 text-primary">{appliedCoupon} applied</span>
                        <button onClick={handleRemoveCoupon} className="text-muted-foreground underline underline-offset-4">Remove</button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t('subtotal')}</span><span className="font-medium text-foreground">?{subtotal.toLocaleString()}</span></div>
                    {discount > 0 && <div className="flex justify-between text-sm text-primary"><span>-{t('discount')}</span><span className="font-medium">-?{discount.toLocaleString()}</span></div>}
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">{t('shipping')}</span><span className="font-medium text-foreground">?{shipping.toLocaleString()}</span></div>
                    <div className="flex justify-between border-t border-border pt-3">
                      <span className="font-display text-lg font-semibold text-foreground">{t('grandTotal')}</span>
                      <span className="font-display text-lg font-semibold text-primary">?{grandTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  <button onClick={() => navigate('/checkout')} className="mt-6 flex h-12 w-full items-center justify-center gap-2 bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                    <ShoppingCart size={16} /> {t('checkout')}
                  </button>
                  <div className="mt-3 flex items-center justify-center gap-2 border border-border py-3">
                    <Lock size={14} className="text-primary" />
                    <span className="text-xs font-medium text-muted-foreground">{t('secureBadge')}</span>
                  </div>
                  <button onClick={() => navigate('/accessories')} className="mt-3 w-full border border-border py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default CartPage;

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import {
  ShoppingCart,
  Heart,
  Share2,
  ChevronLeft,
  Star,
  Truck,
  Shield,
  Package,
  Plus,
  Minus,
  RotateCcw,
  Check,
  Sparkles,
} from 'lucide-react';
import { openSparkPilot } from '../sparkai/components/openSparkPilot';
import { supabase } from '../lib/supabase';
import { getProductById, DEMO_PRODUCTS } from '../data/demoProducts';
import { PageHead } from '../components/PageHead';
import type { Language } from '../types';

interface ProductImage {
  image_url: string;
}

interface Product {
  id: string;
  name_en: string;
  name_bn: string;
  description_en?: string;
  description_bn?: string;
  category: string;
  price: number;
  stock_quantity: number;
  sku?: string;
  is_available: boolean;
  images?: ProductImage[];
  brand?: string;
  rating?: number;
  reviews?: number;
  discount?: number;
  compatibility?: string[];
  specifications?: Record<string, string>;
}

type Status = 'loading' | 'error' | 'not-found' | 'ready';

const FETCH_TIMEOUT_MS = 12000;
const MAX_ID_LENGTH = 128;
const WISHLIST_KEY = 'autospark_wishlist';

const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Sanitize the:id route param: reject empty/malformed values before any fetch. */
function sanitizeId(raw: string | undefined): string | null {
  if (!raw) return null;
  const id = raw.trim().slice(0, MAX_ID_LENGTH);
  if (!id) return null;
  // IDs in this app are alphanumeric + a small set of safe symbols.
  if (!/^[A-Za-z0-9 _\-./#+()]+$/.test(id)) return null;
  return id;
}

function toImageList(input: unknown): ProductImage[] {
  try {
    const parsed = typeof input === 'string' ? JSON.parse(input) : input;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((img) => {
        if (typeof img === 'string') return { image_url: img };
        if (img && typeof img === 'object' && typeof (img as ProductImage).image_url === 'string') {
          return { image_url: (img as ProductImage).image_url };
        }
        return null;
      })
      .filter((x): x is ProductImage => x !== null && x.image_url.length > 0)
      .slice(0, 12);
  } catch {
    return [];
  }
}

/** Normalize + validate any backend/demo row into a safe Product. Returns null if unusable. */
function normalizeProduct(row: unknown): Product | null {
  if (!row || typeof row !== 'object') return null;
  const r = row as Record<string, unknown>;
  const id = typeof r.id === 'string' || typeof r.id === 'number' ? String(r.id) : null;
  const name_en = typeof r.name_en === 'string' && r.name_en.trim() ? r.name_en : null;
  const price = isFiniteNumber(r.price) ? r.price : Number(r.price);
  if (!id || !name_en || !isFiniteNumber(price) || price < 0) return null;

  const stockRaw = Number(r.stock_quantity);
  const discountRaw = Number(r.discount);
  const ratingRaw = Number(r.rating);
  const reviewsRaw = Number(r.reviews);

  return {
    id,
    name_en,
    name_bn: typeof r.name_bn === 'string' ? r.name_bn : '',
    description_en: typeof r.description_en === 'string' ? r.description_en : undefined,
    description_bn: typeof r.description_bn === 'string' ? r.description_bn : undefined,
    category: typeof r.category === 'string' ? r.category : 'Accessories',
    price,
    stock_quantity: Number.isFinite(stockRaw) && stockRaw >= 0 ? Math.floor(stockRaw) : 0,
    sku: typeof r.sku === 'string' ? r.sku : undefined,
    is_available: r.is_available !== false,
    images: toImageList(r.images),
    brand: typeof r.brand === 'string' && r.brand ? r.brand : undefined,
    rating: Number.isFinite(ratingRaw) && ratingRaw >= 0 ? Math.min(5, ratingRaw) : undefined,
    reviews: Number.isFinite(reviewsRaw) && reviewsRaw >= 0 ? Math.floor(reviewsRaw) : undefined,
    discount:
      Number.isFinite(discountRaw) && discountRaw > 0 && discountRaw < 100
        ? discountRaw
        : undefined,
    compatibility: Array.isArray(r.compatibility)
      ? r.compatibility.filter((c): c is string => typeof c === 'string').slice(0, 20)
      : undefined,
    specifications:
      r.specifications && typeof r.specifications === 'object' && !Array.isArray(r.specifications)
        ? Object.fromEntries(
            Object.entries(r.specifications as Record<string, unknown>)
              .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
              .map(([k, v]) => [String(k).slice(0, 80), String(v).slice(0, 200)])
          )
        : undefined,
  };
}

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const formatBDT = (n: number): string => {
  try {
    return `৳${Math.round(n).toLocaleString('en-IN')}`;
  } catch {
    return `৳${Math.round(n)}`;
  }
};

const detailStrings: Record<Language, Record<string, string>> = {
  en: {
    loadingProduct: 'Loading product…',
    loadError: "Couldn't load this product",
    loadErrorDesc: 'The connection timed out. Check your internet and try again.',
    retry: 'Retry',
    backToAccessories: 'Back to Accessories',
    notFound: 'Product not found',
    notFoundDesc: 'This product may have been removed or the link is incorrect.',
    breadcrumb: 'Breadcrumb',
    noImage: 'No image available',
    viewImage: 'View image {count}',
    productImages: 'Product images',
    brand: 'Brand:',
    sku: 'SKU:',
    ratedOutOf5: 'Rated {rating} out of 5',
    reviews: 'reviews',
    priceIncludesTaxes: 'Price includes all taxes',
    outOfStock: 'Out of Stock',
    lowStock: 'Low Stock (only {count} left)',
    inStock: 'In Stock',
    description: 'Description',
    compatibility: 'Compatibility',
    specifications: 'Specifications',
    quantity: 'Quantity:',
    quantityValue: 'Quantity {count}',
    max: 'Max {count}',
    decreaseQty: 'Decrease quantity',
    increaseQty: 'Increase quantity',
    addedToCart: 'Added to cart',
    addedToCartShort: 'Added to Cart!',
    addedShort: 'Added!',
    addToCart: 'Add to Cart',
    askSparkPilotAria: 'Ask SparkPilot about {name}',
    askSparkPilotPrompt:
      'I have a question about "{name}" (৳{price}, {category}). Is it compatible with my car, and is it worth the price?',
    askSparkPilotLabel: 'Ask SparkPilot about this product',
    wishlist: 'Wishlist',
    linkCopied: 'Link copied!',
    share: 'Share',
    copyLink: 'Copy product link:',
    freeShipping: 'Free Shipping',
    freeShippingDesc: 'On orders over ৳2,000',
    securePayment: 'Secure Payment',
    securePaymentDesc: '100% secure checkout',
    returns30Day: '30-Day Returns',
    returnsDesc: 'Easy returns & refunds',
    relatedProducts: 'Related products',
    price: 'Price',
    seoDescription: '{name} in the {category} range at Auto Spark BD, Rajshahi.',
  },
  bn: {
    loadingProduct: 'পণ্য লোড হচ্ছে…',
    loadError: 'এই পণ্যটি লোড করা গেল না',
    loadErrorDesc: 'সংযোগের সময় শেষ হয়ে গেছে। ইন্টারনেট চেক করে আবার চেষ্টা করুন।',
    retry: 'আবার চেষ্টা করুন',
    backToAccessories: 'এক্সেসরিজে ফিরুন',
    notFound: 'পণ্য পাওয়া যায়নি',
    notFoundDesc: 'এই পণ্যটি সরানো হতে পারে বা লিংকটি ভুল হতে পারে।',
    breadcrumb: 'ব্রেডক্রাম্ব',
    noImage: 'কোনো ছবি উপলব্ধ নেই',
    viewImage: 'ছবি {count} দেখুন',
    productImages: 'পণ্যের ছবি',
    brand: 'ব্র্যান্ড:',
    sku: 'এসকিউ:',
    ratedOutOf5: '৫ এর মধ্যে {rating} রেটিং',
    reviews: 'রিভিউ',
    priceIncludesTaxes: 'মূল্যে সকল কর অন্তর্ভুক্ত',
    outOfStock: 'স্টক শেষ',
    lowStock: 'কম স্টক (মাত্র {count}টি বাকি)',
    inStock: 'স্টকে আছে',
    description: 'বর্ণনা',
    compatibility: 'সামঞ্জস্যতা',
    specifications: 'স্পেসিফিকেশন',
    quantity: 'পরিমাণ:',
    quantityValue: 'পরিমাণ {count}',
    decreaseQty: 'পরিমাণ কমান',
    increaseQty: 'পরিমাণ বাড়ান',
    max: 'সর্বোচ্চ {count}',
    addedToCart: 'কার্টে যোগ করা হয়েছে',
    addedToCartShort: 'কার্টে যোগ করা হয়েছে!',
    addedShort: 'যোগ হয়েছে!',
    addToCart: 'কার্টে যোগ করুন',
    askSparkPilotAria: '{name} সম্পর্কে SparkPilot-কে জিজ্ঞাসা করুন',
    askSparkPilotPrompt:
      'আমার "{name}" (৳{price}, {category}) সম্পর্কে একটি প্রশ্ন আছে। এটি কি আমার গাড়ির সাথে সামঞ্জস্যপূর্ণ এবং দামের সাথে মানানসই?',
    askSparkPilotLabel: 'এই পণ্যটি সম্পর্কে SparkPilot-কে জিজ্ঞাসা করুন',
    wishlist: 'ইচ্ছাশূচি',
    linkCopied: 'লিংক কপি হয়েছে!',
    share: 'শেয়ার করুন',
    copyLink: 'পণ্যের লিংক কপি করুন:',
    freeShipping: 'ফ্রি ডেলিভারি',
    freeShippingDesc: '৳২,০০০-এর বেশি অর্ডারে',
    securePayment: 'নিরাপদ পেমেন্ট',
    securePaymentDesc: '১০০% নিরাপদ চেকআউট',
    returns30Day: '৩০ দিনের রিটার্ন',
    returnsDesc: 'সহজ রিটার্ন ও রিফান্ড',
    relatedProducts: 'সম্পর্কিত পণ্য',
    price: 'দাম',
    seoDescription: 'Auto Spark BD, Rajshahi-এ {category} বিভাগের {name}।',
  },
};

const dt = (language: Language, key: string): string =>
  detailStrings[language][key] ?? detailStrings.en[key] ?? key;

const df = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_match: string, key: string) => String(values[key] ?? ''));

export const ProductDetailPage = () => {
  const { id: rawId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { addToCart } = useCart();

  const productId = useMemo(() => sanitizeId(rawId), [rawId]);

  const [status, setStatus] = useState<Status>('loading');
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [shared, setShared] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const mountedRef = useRef(true);
  const cartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (cartTimerRef.current) clearTimeout(cartTimerRef.current);
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, []);

  // Fetch product: race-safe, timed out, and never sets state after unmount.
  useEffect(() => {
    // Per-product UI reset on navigation between products.
    setProduct(null);
    setQuantity(1);
    setSelectedImage(0);
    setAddedToCart(false);
    setShared(false);
    setImgBroken(false);

    if (!productId) {
      setStatus('not-found');
      return;
    }

    setStatus('loading');
    try {
      setIsWishlisted(readWishlist().includes(productId));
    } catch {
      setIsWishlisted(false);
    }

    const controller = new AbortController();
    let cancelled = false;

    const finish = (fn: () => void) => {
      if (!cancelled && mountedRef.current) fn();
    };

    const withTimeout = <T,>(p: PromiseLike<T>): Promise<T> =>
      new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('fetch timeout')), FETCH_TIMEOUT_MS);
        Promise.resolve(p).then(
          (v) => {
            clearTimeout(timer);
            resolve(v);
          },
          (e) => {
            clearTimeout(timer);
            reject(e);
          }
        );
      });

    (async () => {
      // 1) Backend (when configured) with timeout.
      let timedOut = false;
      if (supabase) {
        try {
          const sel =
            'id,name_en,name_bn,description_en,description_bn,category,price,stock_quantity,sku,is_available,images,brand,rating,reviews,discount,compatibility,specifications';
          const res = await withTimeout(
            supabase.from('products').select(sel).eq('id', productId).limit(1).single()
          );
          const normalized = normalizeProduct(res.data);
          if (!res.error && normalized) {
            finish(() => {
              setProduct(normalized);
              setStatus('ready');
            });
            return;
          }
          // Fall through to demo data on query error / invalid row.
        } catch (err) {
          // Timeout or network failure: fall through to demo data.
          timedOut = err instanceof Error && err.message === 'fetch timeout';
          if (import.meta.env.DEV)
            console.warn('[product] backend fetch failed, trying demo data:', err);
        }
      }

      // 2) Demo fallback (offline / misconfigured backend / timeout).
      const demo = normalizeProduct(getProductById(productId));
      finish(() => {
        if (demo) {
          setProduct(demo);
          setStatus('ready');
        } else if (timedOut) {
          setStatus('error');
        } else {
          setStatus('not-found');
        }
      });
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [productId, retryCount]);

  // Clamp quantity whenever product/stock resolves.
  const maxQty = useMemo(() => {
    if (!product) return 1;
    return Math.max(1, Math.min(product.stock_quantity, 999));
  }, [product]);

  useEffect(() => {
    setQuantity((q) => Math.max(1, Math.min(q, maxQty)));
  }, [maxQty]);

  useEffect(() => {
    setImgBroken(false);
  }, [selectedImage, product?.id]);

  const discountedPrice = useMemo(() => {
    if (!product) return 0;
    return product.discount ? product.price * (1 - product.discount / 100) : product.price;
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    return DEMO_PRODUCTS.map((p) => normalizeProduct(p))
      .filter(
        (p): p is Product =>
          !!p && p.id !== product.id && p.category === product.category && p.is_available
      )
      .slice(0, 4);
  }, [product]);

  const productName = product
    ? language === 'bn' && product.name_bn
      ? product.name_bn
      : product.name_en
    : '';
  const productDesc =
    product && language === 'bn' && product.description_bn
      ? product.description_bn
      : product?.description_en;

  const jsonLd = useMemo(() => {
    if (!product) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name_en,
      description: product.description_en || product.name_en,
      sku: product.sku,
      brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
      category: product.category,
      image: product.images?.map((i) => i.image_url),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BDT',
        price: discountedPrice.toFixed(0),
        availability:
          product.stock_quantity > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    };
  }, [product, discountedPrice]);

  const handleAddToCart = useCallback(() => {
    if (!product || quantity < 1 || product.stock_quantity === 0) return;
    try {
      addToCart({
        id: product.id,
        name: productName || product.name_en,
        price: discountedPrice,
        quantity: Math.min(quantity, maxQty),
        image: product.images?.[0]?.image_url,
      });
      setAddedToCart(true);
      if (cartTimerRef.current) clearTimeout(cartTimerRef.current);
      cartTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setAddedToCart(false);
      }, 2000);
      import('sonner').then((m) => m.toast.success(dt(language, 'addedToCart'))).catch(() => {});
    } catch (err) {
      if (import.meta.env.DEV) console.warn('[product] addToCart failed:', err);
    }
  }, [product, quantity, maxQty, addToCart, productName, discountedPrice, language]);

  const toggleWishlist = useCallback(() => {
    if (!product) return;
    setIsWishlisted((prev) => {
      const next = !prev;
      try {
        const list = readWishlist();
        const updated = next
          ? Array.from(new Set([...list, product.id]))
          : list.filter((x) => x !== product.id);
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
      } catch {
        /* storage unavailable: wishlist just won't persist */
      }
      return next;
    });
  }, [product]);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
      if (typeof nav.share === 'function') {
        await nav.share({ title: productName, text: productName, url });
        return;
      }
      throw new Error('Web Share unavailable');
    } catch (err) {
      // User cancelled the native sheet: not an error.
      if (err instanceof DOMException && err.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        setShared(true);
        if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
        shareTimerRef.current = setTimeout(() => {
          if (mountedRef.current) setShared(false);
        }, 2000);
      } catch {
        // Clipboard blocked (permissions): fall back to a prompt the user can copy from.
        try {
          window.prompt(dt(language, 'copyLink'), url);
        } catch {
          /* ignore */
        }
      }
    }
  }, [productName, language]);

  const getStockStatus = () => {
    if (!product || product.stock_quantity === 0)
      return { label: dt(language, 'outOfStock'), color: 'red' as const };
    if (product.stock_quantity <= 5)
      return {
        label: df(dt(language, 'lowStock'), { count: product.stock_quantity }),
        color: 'orange' as const,
      };
    return { label: dt(language, 'inStock'), color: 'green' as const };
  };

  // ---------- States ----------

  if (status === 'loading') {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background"
        role="status"
        aria-live="polite"
        aria-label={dt(language, 'loadingProduct')}
      >
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">{dt(language, 'loadingProduct')}</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-sm px-6" role="alert">
          <p className="text-lg font-bold mb-2 text-foreground">{dt(language, 'loadError')}</p>
          <p className="text-sm mb-6 text-muted-foreground">{dt(language, 'loadErrorDesc')}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-brand-red-dark inline-flex items-center gap-2"
            >
              <RotateCcw size={16} /> {dt(language, 'retry')}
            </button>
            <button
              onClick={() => navigate('/accessories')}
              className="px-5 py-2.5 rounded-lg border border-border text-foreground font-semibold"
            >
              {dt(language, 'backToAccessories')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'not-found' || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center px-6">
          <Package size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-lg font-bold mb-2 text-foreground">{dt(language, 'notFound')}</p>
          <p className="text-sm mb-6 text-muted-foreground">{dt(language, 'notFoundDesc')}</p>
          <button
            onClick={() => navigate('/accessories')}
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-brand-red-dark"
          >
            {dt(language, 'backToAccessories')}
          </button>
        </div>
      </div>
    );
  }

  const stockStatus = getStockStatus();
  const mainImage = product.images?.[selectedImage]?.image_url;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background"
    >
      <PageHead
        path={`/product/${product?.id ?? ''}`}
        seo={{
          title: productName,
          description:
            productDesc ||
            df(dt(language, 'seoDescription'), { name: productName, category: product.category }),
          h1: productName,
          image: product.images?.[0]?.image_url,
        }}
        jsonLd={jsonLd}
      />

      {/* Breadcrumb & Back Button */}
      <div className="bg-card border-b border-border">
        <nav
          aria-label={dt(language, 'breadcrumb')}
          className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-2 text-sm"
        >
          <button
            onClick={() => navigate('/accessories')}
            className="flex items-center gap-2 font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft size={20} aria-hidden />
            {dt(language, 'backToAccessories')}
          </button>
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <span className="text-muted-foreground">{product.category}</span>
          <span aria-hidden className="text-muted-foreground">
            /
          </span>
          <span aria-current="page" className="truncate max-w-[40vw] text-foreground">
            {productName}
          </span>
        </nav>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 pb-32 lg:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Image Gallery */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="mb-4 rounded-lg overflow-hidden bg-muted aspect-square flex items-center justify-center">
              {mainImage && !imgBroken ? (
                <img
                  src={mainImage}
                  alt={productName}
                  className="w-full h-full object-cover"
                  loading="eager"
                  decoding="async"
                  onError={() => setImgBroken(true)}
                />
              ) : (
                <div className="text-center text-muted-foreground">
                  <Package size={60} className="mx-auto mb-2 opacity-50" aria-hidden />
                  <p>{dt(language, 'noImage')}</p>
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div
                className="flex gap-2 flex-wrap"
                role="group"
                aria-label={dt(language, 'productImages')}
              >
                {product.images.map((img, idx) => (
                  <button
                    key={`${img.image_url}-${idx}`}
                    onClick={() => setSelectedImage(idx)}
                    aria-label={df(dt(language, 'viewImage'), { count: idx + 1 })}
                    aria-pressed={selectedImage === idx}
                    className={`w-16 h-16 rounded overflow-hidden border-2 transition ${
                      selectedImage === idx
                        ? 'border-primary'
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt=""
                      aria-hidden
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.visibility = 'hidden';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right: Product Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-3xl font-bold mb-2 text-foreground">{productName}</h1>

            {(product.sku || product.brand) && (
              <div className="flex gap-4 mb-4 text-sm text-muted-foreground">
                {product.brand && (
                  <span>
                    {dt(language, 'brand')} {product.brand}
                  </span>
                )}
                {product.sku && (
                  <span>
                    {dt(language, 'sku')} {product.sku}
                  </span>
                )}
              </div>
            )}

            {product.rating !== undefined && product.rating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="flex items-center gap-1"
                  role="img"
                  aria-label={df(dt(language, 'ratedOutOf5'), {
                    rating: product.rating.toFixed(1),
                  })}
                >
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      aria-hidden
                      className={
                        i < Math.floor(product.rating || 0)
                          ? 'fill-primary text-primary'
                          : 'text-muted-foreground'
                      }
                    />
                  ))}
                </div>
                <span className="text-muted-foreground">
                  {product.rating.toFixed(1)} ({product.reviews || 0} {dt(language, 'reviews')})
                </span>
              </div>
            )}

            {/* Price Section */}
            <div className="mb-6 p-4 rounded-lg bg-primary/10">
              <div className="flex items-baseline gap-2 mb-2 flex-wrap">
                <span className="text-3xl font-bold text-primary">
                  {formatBDT(discountedPrice)}
                </span>
                {product.discount ? (
                  <>
                    <span className="text-lg line-through text-muted-foreground">
                      {formatBDT(product.price)}
                    </span>
                    <span className="ml-2 px-2 py-1 bg-primary text-primary-foreground text-xs rounded font-bold">
                      -{product.discount}%
                    </span>
                  </>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{dt(language, 'priceIncludesTaxes')}</p>
            </div>

            {/* Stock Status */}
            <div
              role="status"
              className={`mb-6 p-3 rounded-lg flex items-center gap-2 ${
                stockStatus.color === 'red' ? 'bg-destructive/10' : 'bg-primary/10'
              }`}
            >
              <span
                aria-hidden
                className={`w-2.5 h-2.5 rounded-full ${stockStatus.color === 'red' ? 'bg-destructive' : 'bg-primary'}`}
              />
              <span
                className={`font-semibold ${stockStatus.color === 'red' ? 'text-destructive' : 'text-primary'}`}
              >
                {stockStatus.label}
              </span>
            </div>

            {/* Description */}
            {productDesc && (
              <div className="mb-6">
                <h2 className="font-bold mb-2 text-foreground">{dt(language, 'description')}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{productDesc}</p>
              </div>
            )}

            {/* Compatibility */}
            {product.compatibility && product.compatibility.length > 0 && (
              <div className="mb-6">
                <h2 className="font-bold mb-2 text-foreground">{dt(language, 'compatibility')}</h2>
                <div className="flex flex-wrap gap-2">
                  {product.compatibility.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-6">
                <h2 className="font-bold mb-3 text-foreground">{dt(language, 'specifications')}</h2>
                <dl className="text-sm text-muted-foreground">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between gap-4 py-1.5 border-b border-border last:border-0"
                    >
                      <dt className="font-medium min-w-0 break-words">{key}</dt>
                      <dd className="text-right break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Quantity Selector & Add to Cart */}
            <div className="mb-6 space-y-3">
              <div className="flex items-center gap-4">
                <span id="qty-label" className="text-muted-foreground">
                  {dt(language, 'quantity')}
                </span>
                <div
                  role="group"
                  aria-labelledby="qty-label"
                  className="flex items-center border border-border rounded"
                >
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label={dt(language, 'decreaseQty')}
                    className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center ${quantity <= 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-secondary'}`}
                  >
                    <Minus size={16} aria-hidden />
                  </button>
                  <span
                    role="status"
                    aria-label={df(dt(language, 'quantityValue'), { count: quantity })}
                    className="px-4 py-2 font-bold tabular-nums text-foreground"
                  >
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={maxQty <= quantity}
                    aria-label={dt(language, 'increaseQty')}
                    className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center ${
                      maxQty <= quantity ? 'opacity-50 cursor-not-allowed' : 'hover:bg-secondary'
                    }`}
                  >
                    <Plus size={16} aria-hidden />
                  </button>
                </div>
                {product.stock_quantity > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {df(dt(language, 'max'), { count: maxQty })}
                  </span>
                )}
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0 || !product.is_available}
                className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
                  product.stock_quantity === 0 || !product.is_available
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : 'bg-primary text-primary-foreground hover:bg-brand-red-dark'
                }`}
              >
                {addedToCart ? (
                  <Check size={20} aria-hidden />
                ) : (
                  <ShoppingCart size={20} aria-hidden />
                )}
                {addedToCart ? dt(language, 'addedToCartShort') : dt(language, 'addToCart')}
              </button>

              {/* Ask SparkPilot: right-side assistant entry point for this product */}
              <button
                onClick={() =>
                  openSparkPilot(
                    df(dt(language, 'askSparkPilotPrompt'), {
                      name: productName,
                      price: discountedPrice.toLocaleString(),
                      category: product.category,
                    })
                  )
                }
                className="w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition text-primary-foreground bg-gradient-to-r from-primary/70 to-brand-red-dark hover:from-primary/60 hover:to-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={df(dt(language, 'askSparkPilotAria'), { name: productName })}
              >
                <Sparkles size={20} aria-hidden />
                {dt(language, 'askSparkPilotLabel')}
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={toggleWishlist}
                aria-pressed={isWishlisted}
                className={`flex-1 py-2 rounded-lg border transition flex items-center justify-center gap-2 ${
                  isWishlisted
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                <Heart size={18} aria-hidden fill={isWishlisted ? 'currentColor' : 'none'} />
                {dt(language, 'wishlist')}
              </button>
              <button
                onClick={handleShare}
                className="flex-1 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition flex items-center justify-center gap-2"
              >
                {shared ? <Check size={18} aria-hidden /> : <Share2 size={18} aria-hidden />}
                {shared ? dt(language, 'linkCopied') : dt(language, 'share')}
              </button>
            </div>

            {/* Info Cards */}
            <div className="space-y-3">
              <div className="p-3 rounded-lg flex items-center gap-3 bg-muted">
                <Truck className="text-primary shrink-0" size={20} aria-hidden />
                <div className="text-sm">
                  <p className="font-bold text-foreground">{dt(language, 'freeShipping')}</p>
                  <p className="text-muted-foreground">{dt(language, 'freeShippingDesc')}</p>
                </div>
              </div>
              <div className="p-3 rounded-lg flex items-center gap-3 bg-muted">
                <Shield className="text-primary shrink-0" size={20} aria-hidden />
                <div className="text-sm">
                  <p className="font-bold text-foreground">{dt(language, 'securePayment')}</p>
                  <p className="text-muted-foreground">{dt(language, 'securePaymentDesc')}</p>
                </div>
              </div>
              <div className="p-3 rounded-lg flex items-center gap-3 bg-muted">
                <Package className="text-primary shrink-0" size={20} aria-hidden />
                <div className="text-sm">
                  <p className="font-bold text-foreground">{dt(language, 'returns30Day')}</p>
                  <p className="text-muted-foreground">{dt(language, 'returnsDesc')}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-12">
            <h2 id="related-heading" className="text-xl font-bold mb-4 text-foreground">
              {dt(language, 'relatedProducts')}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/product/${encodeURIComponent(r.id)}`}
                  className="rounded-lg overflow-hidden border border-border bg-card transition hover:shadow-lg"
                >
                  <div className="aspect-square flex items-center justify-center bg-muted">
                    {r.images?.[0]?.image_url ? (
                      <img
                        src={r.images[0].image_url}
                        alt=""
                        aria-hidden
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Package size={32} aria-hidden className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-semibold truncate text-foreground">
                      {language === 'bn' && r.name_bn ? r.name_bn : r.name_en}
                    </p>
                    <p className="text-sm font-bold text-primary mt-1">
                      {formatBDT(r.discount ? r.price * (1 - r.discount / 100) : r.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile buy bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t border-border bg-card/95 backdrop-blur-md pb-[max(env(safe-area-inset-bottom,0px),0.75rem)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{dt(language, 'price')}</p>
            <p className="text-lg font-bold truncate text-foreground">
              {formatBDT(discountedPrice)}
            </p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0 || !product.is_available}
            className={`flex-1 min-h-[44px] px-4 rounded-lg font-bold flex items-center justify-center gap-2 transition ${
              product.stock_quantity === 0 || !product.is_available
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-brand-red-dark'
            }`}
          >
            {addedToCart ? <Check size={18} aria-hidden /> : <ShoppingCart size={18} aria-hidden />}
            {addedToCart ? dt(language, 'addedShort') : dt(language, 'addToCart')}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetailPage;

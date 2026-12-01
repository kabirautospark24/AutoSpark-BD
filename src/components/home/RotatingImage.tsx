import { useEffect, useMemo, useRef, useState } from 'react';

const base = import.meta.env.BASE_URL;

type RotatingImageProps = {
  /** Paths relative to the public folder, e.g. `car-delivery/12.webp`. */
  images: readonly string[];
  /** How long each image stays on screen. */
  intervalMs: number;
  /** Delay before the first rotation so neighbouring tiles do not change in sync. */
  startDelayMs?: number;
  /** Pause rotation while the card is hovered or focused. */
  paused?: boolean;
  /** Sizing / object-fit / hover classes applied to every image. */
  imgClassName: string;
  /** Positioning classes for the wrapper (e.g. `absolute inset-0`). */
  wrapperClassName?: string;
  width?: number;
  height?: number;
};

/**
 * Shuffle with the current image kept first so the initial paint stays identical,
 * then rotate through the rest of the pool in a random order.
 */
function shuffleKeepingFirst(images: readonly string[]): string[] {
  const [current, ...rest] = images;
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return current ? [current, ...rest] : [];
}

/**
 * Decorative cross-fading image rotator. Only two image layers are mounted, and the
 * next image is decoded before the swap so the transition never flashes an empty frame.
 */
export function RotatingImage({
  images,
  intervalMs,
  startDelayMs = intervalMs,
  paused = false,
  imgClassName,
  wrapperClassName = 'relative',
  width = 640,
  height = 640,
}: RotatingImageProps) {
  const order = useMemo(() => shuffleKeepingFirst(images), [images]);
  const [sources, setSources] = useState<[string, string]>(() => [
    order[0] ?? '',
    order[1] ?? order[0] ?? '',
  ]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef(0);
  const activeSlotRef = useRef(0);
  const pausedRef = useRef(paused);
  const inViewRef = useRef(true);

  pausedRef.current = paused;

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { rootMargin: '120px' }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (order.length < 2 || reduceMotion) return;

    let cancelled = false;
    let timer: number | undefined;
    let firstTick = true;

    const advance = async () => {
      if (pausedRef.current || !inViewRef.current || document.hidden) return;

      const nextSlot = 1 - activeSlotRef.current;
      const nextIndex = (cursorRef.current + 1) % order.length;
      const nextSrc = order[nextIndex];

      const preload = new Image();
      preload.src = `${base}${nextSrc}`;
      try {
        if (typeof preload.decode === 'function') {
          await preload.decode();
        } else {
          await new Promise<void>((resolve, reject) => {
            preload.onload = () => resolve();
            preload.onerror = () => reject(new Error('Image could not be loaded'));
          });
        }
      } catch {
        return; // Try the next image on the following tick instead of showing a blank frame.
      }
      if (cancelled) return;

      cursorRef.current = nextIndex;
      activeSlotRef.current = nextSlot;
      setSources((current) => {
        const next: [string, string] = [current[0], current[1]];
        next[nextSlot] = nextSrc;
        return next;
      });
      setActiveSlot(nextSlot);
    };

    const schedule = () => {
      timer = window.setTimeout(
        () => {
          void advance().finally(() => {
            if (!cancelled) schedule();
          });
        },
        firstTick ? startDelayMs : intervalMs
      );
      firstTick = false;
    };

    schedule();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [intervalMs, order, reduceMotion, startDelayMs]);

  return (
    <div ref={rootRef} className={wrapperClassName} aria-hidden="true">
      {[0, 1].map((slot) => (
        <span
          key={slot}
          className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
            activeSlot === slot ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {sources[slot] && (
            <img
              src={`${base}${sources[slot]}`}
              alt=""
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={imgClassName}
            />
          )}
        </span>
      ))}
    </div>
  );
}

export default RotatingImage;

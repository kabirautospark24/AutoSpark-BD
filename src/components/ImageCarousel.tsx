import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ImageCarouselProps {
  images: { url: string; alt?: string }[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showIndicators?: boolean;
  showArrows?: boolean;
  height?: string;
}

export const ImageCarousel = ({
  images,
  autoPlay = true,
  autoPlayInterval = 4000,
  showIndicators = true,
  showArrows = true,
  height = 'h-64',
}: ImageCarouselProps) => {
  const { theme } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(autoPlay);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(
    typeof document === 'undefined' ? true : !document.hidden
  );

  // Only run the autoplay timer for carousels that are actually on-screen.
  // Listings mount many cards; ticking every one wastes main-thread time.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlay || !isInView || !isPageVisible || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [isAutoPlay, isInView, isPageVisible, images.length, autoPlayInterval]);

  if (!images || images.length === 0) {
    return (
      <div className={`${height} bg-gray-200 flex items-center justify-center rounded-lg`}>
        <p className="text-gray-500">No images available</p>
      </div>
    );
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setIsAutoPlay(false);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setIsAutoPlay(false);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlay(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${height} overflow-hidden group ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}
      onMouseEnter={() => setIsAutoPlay(false)}
      onMouseLeave={() => setIsAutoPlay(autoPlay)}
      role="region"
      aria-roledescription="carousel"
      aria-label={
        images[currentIndex].alt || `Image carousel, slide ${currentIndex + 1} of ${images.length}`
      }
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={encodeURI(images[currentIndex].url)}
          alt={images[currentIndex].alt || `Slide ${currentIndex + 1}`}
          className="w-full h-full object-contain"
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        />
      </AnimatePresence>

      {/* Subtle scrim only behind the dots so the car stays fully bright */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/30 to-transparent h-8 pointer-events-none" />

      {/* Navigation Arrows */}
      {showArrows && images.length > 1 && (
        <>
          <motion.button
            onClick={goToPrevious}
            aria-label="Previous image"
            className={`absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all z-10 ${
              theme === 'dark'
                ? 'bg-white/20 hover:bg-white/40 text-white'
                : 'bg-black/30 hover:bg-black/50 text-white'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft className="h-6 w-6" />
          </motion.button>

          <motion.button
            onClick={goToNext}
            aria-label="Next image"
            className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all z-10 ${
              theme === 'dark'
                ? 'bg-white/20 hover:bg-white/40 text-white'
                : 'bg-black/30 hover:bg-black/50 text-white'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChevronRight className="h-6 w-6" />
          </motion.button>
        </>
      )}

      {/* Indicator Dots */}
      {showIndicators && images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex ? 'true' : undefined}
              className={`rounded-full transition-all ${
                index === currentIndex
                  ? 'bg-white w-2 h-2'
                  : 'bg-white/50 w-2 h-2 hover:bg-white/75'
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>
      )}

      {/* Image counter */}
      {images.length > 1 && (
        <div
          className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-medium z-10 ${
            theme === 'dark' ? 'bg-gray-800/80 text-gray-200' : 'bg-white/80 text-gray-900'
          }`}
        >
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
};

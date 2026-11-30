import { useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ALL_VEHICLES } from '../data/allVehicles';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

// Lazy-load heavy 3D components: they pull in Three.js (~1 MB)
const InteractiveVehicleComparison = lazy(() =>
  import('../components/3d/InteractiveVehicleComparison').then((m) => ({
    default: m.InteractiveVehicleComparison,
  }))
);
const VirtualShowroomTour = lazy(() =>
  import('../components/3d/VirtualShowroomTour').then((m) => ({ default: m.VirtualShowroomTour }))
);

export const VehicleExperiencePage = () => {
  const { language } = useLanguage();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Map ALL_VEHICLES to InteractiveVehicleComparison format, memoized to avoid recomputation
  const comparisonVehicles = useMemo(() => {
    const vehicles = ALL_VEHICLES.map((v) => ({
      id: v.id,
      name: v.model === 'Corolla Cross Z' ? 'Corolla Cross' : v.model,
      brand: v.brand_name,
      image:
        v.images && v.images.length > 0
          ? encodeURI(v.images[0].image_url)
          : v.model === 'Corolla Cross' && v.price === 2800000
            ? 'https://images.pexels.com/photos/3839293/pexels-photo-3839293.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1'
            : v.model === 'Corolla Cross' || v.model === 'Corolla Cross Z'
              ? 'https://images.pexels.com/photos/35509100/pexels-photo-35509100.png?auto=compress&cs=tinysrgb&w=600'
              : '',
      price: v.price,
      specs: {
        engine: v.engine_capacity || '',
        horsepower: 0,
        torque: 0,
        fuel_type: v.fuel_type || '',
        transmission: v.transmission || '',
        seating: 5,
        mileage: v.mileage ? `${v.mileage} km` : '',
        acceleration: '',
        top_speed: '',
        warranty: '',
      },
    }));

    // Ensure Corolla Cross card is always present
    if (!vehicles.some((v) => v.name === 'Corolla Cross')) {
      const corollaCrossZ = ALL_VEHICLES.find((v) => v.model === 'Corolla Cross Z');
      if (corollaCrossZ) {
        vehicles.unshift({
          id: corollaCrossZ.id,
          name: 'Corolla Cross',
          brand: corollaCrossZ.brand_name,
          image:
            corollaCrossZ.images && corollaCrossZ.images.length > 0
              ? encodeURI(corollaCrossZ.images[0].image_url)
              : 'https://images.pexels.com/photos/35509100/pexels-photo-35509100.png?auto=compress&cs=tinysrgb&w=600',
          price: corollaCrossZ.price,
          specs: {
            engine: corollaCrossZ.engine_capacity || '',
            horsepower: 0,
            torque: 0,
            fuel_type: corollaCrossZ.fuel_type || '',
            transmission: corollaCrossZ.transmission || '',
            seating: 5,
            mileage: corollaCrossZ.mileage ? `${corollaCrossZ.mileage} km` : '',
            acceleration: '',
            top_speed: '',
            warranty: '',
          },
        });
      }
    }

    return vehicles;
  }, []);
  return (
    <div className={`min-h-screen pt-32 pb-20 ${theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 lg:px-8">
        {/* Page Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1
            className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}
          >
            {language === 'en' ? 'Vehicle Experience' : 'গাড়ি অভিজ্ঞতা'}
          </h1>
          <p
            className={`text-lg max-w-2xl mx-auto ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}
          >
            {language === 'en'
              ? 'Explore our interactive tools to compare vehicles and tour our showroom in 360°'
              : '360° তে আমাদের শোরুম ট্যুর করতে এবং গাড়ি তুলনা করতে আমাদের ইন্টারেক্টিভ সরঞ্জামগুলি অন্বেষণ করুন'}
          </p>
        </motion.div>
        {/* Interactive Vehicle Comparison Section */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
        >
          <div className="mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2
                className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
              >
                {language === 'en' ? 'Interactive Vehicle Comparison' : 'ইন্টারেক্টিভ গাড়ি তুলনা'}
              </h2>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {language === 'en'
                  ? 'Compare multiple vehicles side-by-side with detailed specifications'
                  : 'বিস্তারিত স্পেসিফিকেশন সহ একাধিক গাড়ি পাশাপাশি তুলনা করুন'}
              </p>
            </motion.div>
            <div className="mt-4 h-1 w-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Suspense
              fallback={
                <div role="status" className="h-96 flex flex-col items-center justify-center gap-3">
                  <div
                    className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"
                    aria-hidden
                  />
                  <span className="text-gray-400">Loading 3D experience…</span>
                </div>
              }
            >
              <InteractiveVehicleComparison vehicles={comparisonVehicles.filter((v) => v.image)} />
            </Suspense>
          </motion.div>
        </motion.div>
        {/* Divider */}
        <motion.div
          className={`my-16 h-1 w-full rounded-full ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-transparent via-gray-700 to-transparent'
              : 'bg-gradient-to-r from-transparent via-gray-300 to-transparent'
          }`}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        />
        {/* Virtual Showroom Tour Section */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
        >
          <div className="mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2
                className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
              >
                {language === 'en' ? 'Virtual Showroom Tour' : 'ভার্চুয়াল শোরুম ট্যুর'}
              </h2>
              <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {language === 'en'
                  ? 'Take a guided tour of our showroom and service facilities in 360°'
                  : '360° এ আমাদের শোরুম এবং পরিষেবা সুবিধাগুলির একটি গাইডেড ট্যুর করুন'}
              </p>
            </motion.div>
            <div className="mt-4 h-1 w-16 bg-gradient-to-r from-[#D6001C] to-cyan-500 rounded-full" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Suspense
              fallback={
                <div role="status" className="h-96 flex flex-col items-center justify-center gap-3">
                  <div
                    className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"
                    aria-hidden
                  />
                  <span className="text-gray-400">Loading virtual tour…</span>
                </div>
              }
            >
              <VirtualShowroomTour />
            </Suspense>
          </motion.div>
        </motion.div>
        {/* CTA Section */}
        <motion.div
          className={`rounded-2xl p-12 text-center mt-20 ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-blue-900 to-cyan-900'
              : 'bg-gradient-to-r from-[#D6001C] to-cyan-600'
          }`}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          whileHover={{
            boxShadow:
              theme === 'dark'
                ? '0 20px 40px rgba(59, 130, 246, 0.2)'
                : '0 20px 40px rgba(37, 99, 235, 0.3)',
          }}
        >
          <h3 className="text-2xl lg:text-3xl font-bold mb-4 text-white">
            {language === 'en'
              ? 'Ready to Find Your Perfect Vehicle?'
              : 'আপনার নিখুঁত গাড়ি খুঁজতে প্রস্তুত?'}
          </h3>
          <p className="text-lg mb-8 text-blue-100">
            {language === 'en'
              ? 'Use these interactive tools to explore our inventory and discover the vehicle that matches your needs'
              : 'আমাদের ইনভেন্টরি অন্বেষণ করতে এবং আপনার প্রয়োজন অনুসারে গাড়ি আবিষ্কার করতে এই ইন্টারেক্টিভ সরঞ্জামগুলি ব্যবহার করুন'}
          </p>
          <motion.button
            onClick={() => navigate('/inventory')}
            className={`px-8 py-3 rounded-lg font-bold text-white transition-all ${
              theme === 'dark' ? 'bg-white/20 hover:bg-white/30' : 'bg-white/20 hover:bg-white/30'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {language === 'en' ? 'View Inventory' : 'ইনভেন্টরি দেখুন'}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

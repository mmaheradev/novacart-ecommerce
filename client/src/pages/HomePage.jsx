import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import ProductCard from '../components/common/ProductCard';
import SkeletonCard from '../components/common/SkeletonCard';

const VALUE_PROPS = [
  {
    icon: Truck,
    title: 'Free Express Shipping',
    subtitle: 'Complimentary delivery on orders above ₹999',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    subtitle: 'Razorpay checkout & Cash on Delivery',
  },
  {
    icon: RefreshCw,
    title: 'Live Order Tracking',
    subtitle: 'Real-time updates & easy cancellation',
  },
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productService.getProducts({ featured: true, limit: 8 }),
          categoryService.getCategories(),
        ]);
        setFeaturedProducts(prodRes.products || []);
        setCategories(catRes.categories || []);
      } catch (err) {
        console.error('Home fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#0B0B0D]">
        <div className="container-page py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-5"
          >
            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.1] text-zinc-950 dark:text-white">
              Precision Gear for Everyday Living
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 text-base sm:text-lg max-w-lg leading-relaxed">
              Curated audio, minimalist homeware, and daily essentials built to last—with fast dispatch and live order tracking.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                Shop Collection <ArrowRight size={16} strokeWidth={2} />
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-400 dark:hover:border-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
              >
                Browse Categories
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
          >
            <Link
              to="/shop"
              className="group block relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-900 shadow-xl shadow-black/10 dark:shadow-black/50 aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
            >
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85"
                alt="Studio Wireless Headphones"
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Shipping, Payment & Tracking */}
      <section className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#111114]">
        <div className="container-page py-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {VALUE_PROPS.map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80"
            >
              <div className="h-10 w-10 shrink-0 rounded-lg bg-[#FFD600]/15 text-amber-700 dark:text-[#FFD600] flex items-center justify-center">
                <Icon size={19} strokeWidth={1.75} />
              </div>
              <div>
                <p className="font-semibold text-sm text-zinc-950 dark:text-zinc-100">
                  {title}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Shop by Category
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Explore curated collections across departments
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-medium text-zinc-900 dark:text-[#FFD600] inline-flex items-center gap-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] rounded"
          >
            View All <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-xl aspect-[4/3] bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                />
              ))
            : categories.slice(0, 4).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-[#FFD600] dark:hover:border-[#FFD600]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
                >
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 flex flex-col justify-end p-4">
                    <h3 className="text-white group-hover:text-[#FFD600] transition-colors font-semibold text-base">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-zinc-300 tabular-nums mt-0.5">
                      {cat.productCount || 0} products
                    </p>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-page pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Featured Products
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
              Top picks loved by our customers
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-zinc-900 dark:text-[#FFD600] inline-flex items-center gap-1 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] rounded"
          >
            All Products <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => <SkeletonCard key={idx} />)
            : featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </section>
    </div>
  );
}

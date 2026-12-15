import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import StarRating from './StarRating';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCart } from '../../context/CartContext';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const imageUrl = product.images?.[0]?.url || FALLBACK_IMG;
  const discount =
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] overflow-hidden flex flex-col hover:border-zinc-300 dark:hover:border-[#FFD600]/60 transition-colors"
    >
      <Link
        to={`/products/${product.slug || product._id}`}
        className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
      >
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-xs font-semibold bg-[#FFD600] text-black tabular-nums">
            -{discount}%
          </span>
        )}
        {product.stock < 1 && (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md text-xs font-medium bg-zinc-950/85 text-zinc-100">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs font-medium text-amber-700 dark:text-[#FFD600] mb-1">
          {product.category?.name || product.brand}
        </div>
        <Link
          to={`/products/${product.slug || product._id}`}
          className="font-medium text-zinc-950 dark:text-zinc-100 line-clamp-2 hover:text-amber-700 dark:hover:text-[#FFD600] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600] rounded"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <StarRating
            rating={product.ratingsAverage}
            count={product.ratingsCount}
            size={14}
          />
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div className="tabular-nums">
            <span className="text-base font-semibold text-zinc-950 dark:text-white">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-500 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stock < 1}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#FFD600] hover:bg-[#E6C000] text-black disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD600]"
          >
            <ShoppingBag size={14} strokeWidth={2} />
            Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}

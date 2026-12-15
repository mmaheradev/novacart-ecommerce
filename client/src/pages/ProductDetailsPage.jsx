import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingBag,
  CheckCircle2,
  ArrowLeft,
  Minus,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/common/StarRating';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80';

export default function ProductDetailsPage() {
  const { idOrSlug } = useParams();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductAndReviews = async () => {
    setLoading(true);
    try {
      const prodRes = await productService.getProduct(idOrSlug);
      setProduct(prodRes.product);
      setActiveImg(0);
      const revRes = await productService.getReviews(prodRes.product._id);
      setReviews(revRes.reviews || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductAndReviews();
  }, [idOrSlug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await productService.submitReview(product._id, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      toast.success('Review submitted!');
      setReviewTitle('');
      setReviewComment('');
      await loadProductAndReviews();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await productService.deleteReview(reviewId);
      toast.success('Review removed');
      await loadProductAndReviews();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="aspect-square rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-6 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-28 w-full bg-zinc-200 dark:bg-zinc-800 rounded" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-20 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Link to="/shop" className="mt-4 inline-block text-amber-700 dark:text-[#FFD600] hover:underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images =
    product.images?.length > 0 ? product.images : [{ url: FALLBACK_IMG }];

  return (
    <div className="container-page py-10">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white mb-6"
      >
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <img
              src={images[activeImg]?.url || FALLBACK_IMG}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImg(idx)}
                  className={`h-20 w-20 rounded-xl overflow-hidden border-2 transition ${
                    activeImg === idx
                      ? 'border-[#FFD600]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${product.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              {product.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              {product.category?.name && (
                <span className="font-medium text-amber-700 dark:text-[#FFD600]">
                  {product.category.name}
                </span>
              )}
              {product.subcategory && <span>{product.subcategory}</span>}
              <span className="tabular-nums">{product.soldCount || 0} sold</span>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <StarRating
                rating={product.ratingsAverage}
                count={product.ratingsCount}
              />
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">
              {formatCurrency(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-lg text-zinc-400 line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-sm">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 size={16} /> In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-rose-600 font-medium">Out of Stock</span>
            )}
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141418]">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-xl"
              >
                <Minus size={16} />
              </button>
              <span className="px-5 font-semibold text-sm">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 1, q + 1))
                }
                className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-xl"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, quantity)}
              disabled={product.stock < 1}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold font-semibold disabled:opacity-40 transition"
            >
              <ShoppingBag size={18} />
              Add to Cart
            </button>
          </div>

          {/* Specifications */}
          {product.specifications &&
            Object.keys(product.specifications).length > 0 && (
              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <h3 className="font-semibold text-sm mb-3">Specifications</h3>
                <dl className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <div key={key} className="contents">
                      <dt className="text-zinc-500 dark:text-zinc-400">{key}</dt>
                      <dd className="font-medium">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 pt-10 border-t border-zinc-200 dark:border-zinc-800 grid lg:grid-cols-3 gap-10">
        <div>
          <h2 className="text-xl font-bold mb-2">Customer Reviews</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 tabular-nums">
            {product.ratingsCount} review{product.ratingsCount === 1 ? '' : 's'} — Average{' '}
            {product.ratingsAverage || 0} / 5
          </p>

          {isAuthenticated ? (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 space-y-4"
            >
              <h3 className="font-semibold text-sm">Write a Review</h3>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      size={22}
                      className={
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-zinc-300 dark:text-zinc-600'
                      }
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Headline (optional)"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Share your experience with this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-[#FFD600] text-black font-semibold text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 text-sm">
              <Link to="/login" className="text-amber-700 dark:text-[#FFD600] font-semibold hover:underline">
                Sign in
              </Link>{' '}
              to write a review.
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {rev.user?.name || 'Customer'}
                      </span>
                      {rev.isVerifiedPurchase && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StarRating rating={rev.rating} size={14} />
                      <span className="text-xs text-zinc-400">
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>
                  </div>
                  {(user?._id === rev.user?._id || user?.role === 'admin') && (
                    <button
                      onClick={() => handleDeleteReview(rev._id)}
                      className="text-zinc-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
                {rev.title && (
                  <h4 className="font-semibold text-sm mt-3">{rev.title}</h4>
                )}
                <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1.5">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

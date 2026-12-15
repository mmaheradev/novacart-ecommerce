import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';

export default function CartPage() {
  const { cart, cartLoading, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const shipping = cart.subtotal >= 999 || cart.subtotal === 0 ? 0 : 79;
  const tax = Math.round(cart.subtotal * 0.18 * 100) / 100;
  const total = Math.round((cart.subtotal + shipping + tax) * 100) / 100;

  if (cartLoading) {
    return (
      <div className="container-page py-12">
        <div className="h-48 rounded-xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shopping Cart</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {cart.totalItems} item{cart.totalItems === 1 ? '' : 's'} in your cart
          </p>
        </div>
        {cart.items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-sm font-medium text-rose-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet. Explore our catalog to find something you love."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418]"
              >
                <Link
                  to={`/products/${product.slug || product._id}`}
                  className="h-24 w-24 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0"
                >
                  <img
                    src={
                      product.images?.[0]?.url ||
                      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${product.slug || product._id}`}
                    className="font-semibold hover:text-amber-700 dark:text-[#FFD600] line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {formatCurrency(product.price)} each
                  </p>
                  {product.stock <= 5 && (
                    <p className="text-xs text-amber-600 mt-1">
                      Only {product.stock} left in stock
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700">
                    <button
                      onClick={() => updateQuantity(product._id, quantity - 1)}
                      className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-xl"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-3.5 text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-xl disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <span className="font-bold w-24 text-right">
                    {formatCurrency(lineTotal)}
                  </span>

                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="p-2 text-zinc-400 hover:text-rose-600 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 h-fit space-y-4">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Subtotal</span>
                <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">GST (18%)</span>
                <span className="font-medium">{formatCurrency(tax)}</span>
              </div>
              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={() =>
                navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout')
              }
              className="w-full py-3 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold font-semibold text-sm inline-flex items-center justify-center gap-2 transition"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

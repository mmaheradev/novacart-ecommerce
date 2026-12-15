import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#0B0B0D] mt-12">
      <div className="container-page py-10 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg text-zinc-950 dark:text-white">
            <span className="h-8 w-8 rounded-lg bg-[#FFD600] text-black flex items-center justify-center">
              <Store size={18} strokeWidth={2} />
            </span>
            <span>NovaCart</span>
          </Link>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Curated electronics, minimalist homeware, and everyday gear built to last.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-sm text-zinc-950 dark:text-white mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <li><Link to="/shop" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">Categories</Link></li>
            <li><Link to="/shop?sort=popular" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">Best Sellers</Link></li>
            <li><Link to="/shop?sort=newest" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">New Arrivals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-sm text-zinc-950 dark:text-white mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <li><Link to="/profile" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">My Profile</Link></li>
            <li><Link to="/orders" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">My Orders</Link></li>
            <li><Link to="/cart" className="hover:text-zinc-950 dark:hover:text-[#FFD600] transition-colors">Shopping Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-sm text-zinc-950 dark:text-white mb-3">Support</h4>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Free express shipping above ₹999. Razorpay & Cash on Delivery supported.
          </p>
        </div>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800/80 py-4 text-center text-xs text-zinc-500 dark:text-zinc-500">
        © {new Date().getFullYear()} NovaCart. All rights reserved.
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, MapPin, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { authService } from '../services/authService';
import { orderService, paymentService } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CheckoutPage() {
  const { user, refreshProfile } = useAuth();
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  useEffect(() => {
    if (user?.addresses?.length > 0 && !selectedAddressId) {
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(def._id);
      setAddress({
        fullName: def.fullName,
        phone: def.phone,
        street: def.street,
        city: def.city,
        state: def.state,
        postalCode: def.postalCode,
        country: def.country || 'India',
      });
    }
  }, [user, selectedAddressId]);

  const handleSelectSaved = (addr) => {
    setSelectedAddressId(addr._id);
    setAddress({
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
    });
  };

  const shipping = cart.subtotal >= 999 || cart.subtotal === 0 ? 0 : 79;
  const tax = Math.round(cart.subtotal * 0.18 * 100) / 100;
  const total = Math.round((cart.subtotal + shipping + tax) * 100) / 100;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSubmitting(true);
    try {
      if (saveAddress && !selectedAddressId) {
        await authService.addAddress({ ...address, label: 'Shipping' }).catch(() => {});
        refreshProfile();
      }

      if (paymentMethod === 'COD') {
        const res = await orderService.createOrder({
          shippingAddress: address,
          paymentMethod: 'COD',
        });
        await refreshCart();
        toast.success('Order placed successfully!');
        navigate(`/order-confirmation/${res.order.orderId}`);
        return;
      }

      // Razorpay Test Mode Flow
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Unable to load Razorpay checkout SDK');
        setSubmitting(false);
        return;
      }

      const rzpData = await paymentService.createRazorpayOrder();

      const options = {
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: 'NovaCart Store',
        description: 'Order Payment',
        order_id: rzpData.razorpayOrderId,
        handler: async (response) => {
          try {
            const verifyRes = await paymentService.verifyRazorpayPayment({
              ...response,
              shippingAddress: address,
            });
            await refreshCart();
            toast.success('Payment verified & order confirmed!');
            navigate(`/order-confirmation/${verifyRes.order.orderId}`);
          } catch (err) {
            toast.error(err.message);
          }
        },
        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: address.phone,
        },
        theme: { color: '#4f46e5' },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed');
      });
      razorpay.open();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Saved Addresses */}
          {user?.addresses?.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6">
              <h2 className="font-semibold text-base mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-amber-700 dark:text-[#FFD600]" /> Saved Addresses
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectSaved(addr)}
                    className={`text-left p-3.5 rounded-xl border transition ${
                      selectedAddressId === addr._id
                        ? 'border-[#FFD600] bg-[#FFD600]/10'
                        : 'border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    <div className="font-semibold text-sm">{addr.fullName}</div>
                    <div className="text-xs text-zinc-500 mt-1">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4">
            <h2 className="font-semibold text-base">Shipping Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Full Name</label>
                <input
                  required
                  value={address.fullName}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, fullName: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Phone Number</label>
                <input
                  required
                  value={address.phone}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, phone: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1.5">Street Address</label>
                <input
                  required
                  value={address.street}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, street: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">City</label>
                <input
                  required
                  value={address.city}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, city: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">State</label>
                <input
                  required
                  value={address.state}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, state: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Postal Code</label>
                <input
                  required
                  value={address.postalCode}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, postalCode: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Country</label>
                <input
                  required
                  value={address.country}
                  onChange={(e) => {
                    setSelectedAddressId('');
                    setAddress({ ...address, country: e.target.value });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
            </div>

            {!selectedAddressId && (
              <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 pt-1">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                />
                Save this address to my profile
              </label>
            )}
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4">
            <h2 className="font-semibold text-base">Payment Method</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${
                  paymentMethod === 'COD'
                    ? 'border-[#FFD600] bg-[#FFD600]/10'
                    : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <Banknote className="text-amber-700 dark:text-[#FFD600] shrink-0 mt-0.5" size={20} />
                <div>
                  <div className="font-semibold text-sm">Cash on Delivery</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    Pay in cash when your order arrives
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition ${
                  paymentMethod === 'Razorpay'
                    ? 'border-[#FFD600] bg-[#FFD600]/10'
                    : 'border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <CreditCard className="text-amber-700 dark:text-[#FFD600] shrink-0 mt-0.5" size={20} />
                <div>
                  <div className="font-semibold text-sm">Razorpay (Test Mode)</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    UPI, Cards & NetBanking via Razorpay
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 h-fit space-y-4">
          <h2 className="text-lg font-bold">Order Summary</h2>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div key={product._id} className="flex justify-between text-sm gap-2">
                <span className="text-zinc-600 dark:text-zinc-300 truncate">
                  {product.name} × {quantity}
                </span>
                <span className="font-medium shrink-0">
                  {formatCurrency(lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Subtotal</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">GST (18%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex justify-between text-base font-bold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cart.items.length === 0}
            className="w-full py-3 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold font-semibold text-sm disabled:opacity-50 transition"
          >
            {submitting
              ? 'Processing...'
              : paymentMethod === 'Razorpay'
              ? `Pay ${formatCurrency(total)}`
              : `Place Order (${formatCurrency(total)})`}
          </button>

          <p className="text-[11px] text-zinc-400 flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} /> Server-verified prices & stock
          </p>
        </div>
      </form>
    </div>
  );
}

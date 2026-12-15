import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  ArrowLeft,
  XCircle,
  Truck,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService';
import StatusBadge from '../components/common/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatCurrency';

const TRACKING_STEPS = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const CANCELLABLE = ['Order Placed', 'Confirmed', 'Processing'];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await orderService.getOrder(id);
      setOrder(res.order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleCancel = async () => {
    const reason = window.prompt('Reason for cancellation (optional):') || '';
    setCancelling(true);
    try {
      const res = await orderService.cancelOrder(order._id, reason);
      setOrder(res.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-14 text-center">Loading tracking info...</div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-16 text-center">
        <h2 className="text-xl font-bold">Order not found</h2>
        <Link to="/orders" className="mt-3 inline-block text-amber-700 dark:text-[#FFD600] hover:underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = TRACKING_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'Cancelled';

  return (
    <div className="container-page py-10 max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white mb-2"
          >
            <ArrowLeft size={15} /> Back to Orders
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-mono">
              {order.orderId}
            </h1>
            <StatusBadge status={order.orderStatus} />
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Placed on {formatDateTime(order.createdAt)}</span>
            {order.estimatedDelivery && !isCancelled && (
              <span>Estimated delivery: {formatDate(order.estimatedDelivery)}</span>
            )}
          </p>
        </div>

        {CANCELLABLE.includes(order.orderStatus) && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-sm font-semibold disabled:opacity-50"
          >
            <XCircle size={16} />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Status Timeline */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6">
        <h2 className="font-semibold text-base mb-6 flex items-center gap-2">
          <Truck size={18} className="text-amber-700 dark:text-[#FFD600]" /> Order Status Timeline
        </h2>

        {isCancelled ? (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-sm">
            <strong>Order Cancelled:</strong>{' '}
            {order.cancellationReason || 'Cancelled'} ({formatDateTime(order.cancelledAt)})
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
            {TRACKING_STEPS.map((step, idx) => {
              const completed = idx <= currentStepIndex;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center mb-2 ${
                      completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {completed ? <CheckCircle2 size={18} /> : <Circle size={16} />}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      completed
                        ? 'text-zinc-900 dark:text-white'
                        : 'text-zinc-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {order.statusHistory?.length > 0 && (
          <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
            <h3 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Activity Log
            </h3>
            {order.statusHistory
              .slice()
              .reverse()
              .map((entry, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-300"
                >
                  <span>
                    <strong>{entry.status}</strong> — {entry.note}
                  </span>
                  <span className="text-zinc-400">
                    {formatDateTime(entry.timestamp)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Items & Shipping */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-4">
          <h2 className="font-semibold text-base">Purchased Products</h2>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center gap-4">
                <img
                  src={
                    item.image ||
                    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80'
                  }
                  alt={item.name}
                  className="h-16 w-16 rounded-xl object-cover bg-zinc-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  <p className="text-xs text-zinc-500">
                    Qty: {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <div className="font-semibold text-sm">
                  {formatCurrency(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-2 text-sm">
            <h2 className="font-semibold flex items-center gap-2 mb-2">
              <MapPin size={16} className="text-amber-700 dark:text-[#FFD600]" /> Shipping Address
            </h2>
            <p className="font-medium">{order.shippingAddress.fullName}</p>
            <p className="text-zinc-500 text-xs">
              {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} - {order.shippingAddress.postalCode}
            </p>
            <p className="text-zinc-500 text-xs">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-6 space-y-2 text-sm">
            <h2 className="font-semibold mb-2">Payment Summary</h2>
            <div className="flex justify-between">
              <span className="text-zinc-500">Method</span>
              <span className="font-medium">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Items</span>
              <span>{formatCurrency(order.itemsPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Shipping</span>
              <span>
                {order.shippingPrice === 0
                  ? 'Free'
                  : formatCurrency(order.shippingPrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">GST</span>
              <span>{formatCurrency(order.taxPrice)}</span>
            </div>
            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-2 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

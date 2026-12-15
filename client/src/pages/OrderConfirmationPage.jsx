import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { orderService } from '../services/orderService';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getOrder(orderId)
      .then((res) => setOrder(res.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="container-page py-16 text-center">Loading order details...</div>
    );
  }

  return (
    <div className="container-page py-16 max-w-2xl">
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-8 text-center space-y-5 shadow-sm">
        <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 size={36} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          Thank you! Your order is placed.
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Order ID:{' '}
          <span className="font-mono font-semibold text-zinc-900 dark:text-white">
            {order?.orderId || orderId}
          </span>
        </p>

        {order && (
          <div className="text-left rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 p-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Payment Method</span>
              <span className="font-semibold">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Total Amount</span>
              <span className="font-bold">{formatCurrency(order.totalPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Estimated Delivery</span>
              <span className="font-medium">{formatDate(order.estimatedDelivery)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/orders/track/${order?.orderId || orderId}`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#FFD600] hover:bg-[#E6C000] text-black font-semibold text-sm font-semibold"
          >
            <Package size={16} /> Track Order
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-semibold"
          >
            Continue Shopping <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}

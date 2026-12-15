import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { orderService } from '../services/orderService';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-page py-10 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          View your order history and track active deliveries
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-zinc-200 dark:bg-zinc-800 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Once you place an order, you can track its status and delivery timeline here."
          actionLabel="Browse Products"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-bold text-sm">
                    {order.orderId}
                  </span>
                  <StatusBadge status={order.orderStatus} />
                  <StatusBadge status={order.paymentInfo?.status || 'pending'} />
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                  <span>Placed on {formatDate(order.createdAt)}</span>
                  <span>{order.items.length} item{order.items.length === 1 ? '' : 's'}</span>
                  <span>{order.paymentMethod}</span>
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-right">
                  <div className="text-xs text-zinc-500">Total</div>
                  <div className="font-bold text-base">
                    {formatCurrency(order.totalPrice)}
                  </div>
                </div>
                <Link
                  to={`/orders/track/${order.orderId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-[#FFD600] text-black font-semibold text-xs font-semibold hover:opacity-90"
                >
                  Track <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

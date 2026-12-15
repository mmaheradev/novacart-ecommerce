import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAnalytics()
      .then((res) => setAnalytics(res.analytics))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl bg-zinc-100 dark:bg-zinc-900 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Revenue',
      value: formatCurrency(analytics?.totalRevenue || 0),
      icon: IndianRupee,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    },
    {
      label: 'Total Orders',
      value: analytics?.totalOrders || 0,
      icon: ShoppingBag,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    },
    {
      label: 'Customers',
      value: analytics?.totalCustomers || 0,
      icon: Users,
      color: 'bg-[#FFD600]/15 text-amber-700 dark:text-[#FFD600]',
    },
    {
      label: 'Products',
      value: analytics?.totalProducts || 0,
      icon: Package,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Store performance, recent orders, and inventory alerts
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {label}
              </p>
              <p className="text-2xl font-extrabold mt-1">{value}</p>
            </div>
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-amber-700 dark:text-[#FFD600] hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="pb-2.5 font-medium">Order ID</th>
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Date</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {(analytics?.recentOrders || []).map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 font-mono text-xs font-semibold">
                      {order.orderId}
                    </td>
                    <td className="py-3">{order.user?.name || 'Guest'}</td>
                    <td className="py-3 text-xs text-zinc-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="py-3 text-right font-semibold">
                      {formatCurrency(order.totalPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <AlertTriangle size={17} className="text-amber-500" /> Low Stock Alerts
          </h2>
          {analytics?.lowStockProducts?.length === 0 ? (
            <p className="text-sm text-zinc-500">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {(analytics?.lowStockProducts || []).map((prod) => (
                <div
                  key={prod._id}
                  className="flex items-center justify-between text-sm p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-medium truncate">{prod.name}</p>
                    <p className="text-xs text-zinc-500">{prod.category?.name}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-200/80 text-amber-900 shrink-0">
                    {prod.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Best Selling Products */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5">
        <h2 className="font-semibold flex items-center gap-2 mb-4">
          <TrendingUp size={17} className="text-amber-700 dark:text-[#FFD600]" /> Best-Selling Products
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {(analytics?.bestSellingProducts || []).map((prod) => (
            <div
              key={prod._id}
              className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1.5"
            >
              <p className="font-semibold text-sm line-clamp-1">{prod.name}</p>
              <p className="text-xs text-zinc-500">{formatCurrency(prod.price)}</p>
              <p className="text-xs font-semibold text-emerald-600">
                {prod.soldCount} sold
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

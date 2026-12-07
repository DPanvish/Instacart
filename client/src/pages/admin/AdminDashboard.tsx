import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  PackageIcon,
  UsersIcon,
  ShoppingBagIcon,
  AlertTriangleIcon,
  ArrowRightIcon,
} from "lucide-react";
import Loading from "../../components/Loading";
import { dummyAdminDashboardData, statusColors } from "../../assets/assets";
import type { Order } from "../../types";

interface Stats {
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  outOfStock: number;
  recentOrders: Order[];
}

export default function AdminDashboard() {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStats(dummyAdminDashboardData as unknown as Stats);
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const cards = stats
    ? [
        {
          label: "Total Orders",
          value: stats.totalOrders,
          icon: ShoppingBagIcon,
        },
        { label: "Total Users", value: stats.totalUsers, icon: UsersIcon },
        {
          label: "Total Products",
          value: stats.totalProducts,
          icon: PackageIcon,
        },
        {
          label: "Out of Stock",
          value: stats.outOfStock,
          icon: AlertTriangleIcon,
        },
      ]
    : [];

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="admin-stat-card group">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0e1e15] tracking-tight">
                {card.value}
              </p>
              <p className="text-xs sm:text-sm font-medium text-[#6e7f75] mt-0.5">
                {card.label}
              </p>
            </div>
            <div className="size-11 rounded-2xl flex-center bg-[#fff4ed] border border-[#fed7aa] text-[#ea580c] shrink-0 group-hover:scale-105 transition-transform">
              <card.icon className="size-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="admin-table-card">
        <div className="admin-table-header">
          <h2 className="text-lg font-extrabold text-[#0e1e15] tracking-tight">
            Recent Orders
          </h2>
          <Link to="/admin/orders" className="section-link group">
            <span>View All</span>
            <ArrowRightIcon className="size-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#e8e3d8]">
                <th className="admin-table-th">Order ID</th>
                <th className="admin-table-th">Customer</th>
                <th className="admin-table-th">Items</th>
                <th className="admin-table-th">Total</th>
                <th className="admin-table-th">Status</th>
                <th className="admin-table-th">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece3]">
              {stats?.recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-[#6e7f75]"
                  >
                    No orders yet.
                  </td>
                </tr>
              ) : (
                stats?.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-[#fbf9f5] transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-xs font-bold text-[#0f3822]">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0e1e15]">
                        {typeof order.user === "object" && order.user !== null
                          ? order.user.name
                          : "—"}
                      </p>
                      <p className="text-xs text-[#6e7f75]">
                        {typeof order.user === "object" && order.user !== null
                          ? order.user.email
                          : ""}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-[#3c4c42]">
                      {order.items?.length || 0} items
                    </td>
                    <td className="px-6 py-4 font-bold text-[#0f3822]">
                      {currency}{order.total?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          statusColors[order.status] ||
                          "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#6e7f75]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

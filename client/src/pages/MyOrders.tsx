import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import type { Order } from "../types";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { statusColors } from "../assets/assets";
import Loading from "../components/Loading";
import { CalendarIcon, ChevronRightIcon, PackageIcon } from "lucide-react";
import api from "../config/api";
import toast from "react-hot-toast";

const MyOrders = () => {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("all");

  const tabs = ["All", "Placed", "Out for Delivery", "Delivered"];

  const { clearCart } = useCart();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (searchParams.get("clearCart")) {
      clearCart();
      setSearchParams({});
      const timer = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["orders"] });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [clearCart, searchParams, setSearchParams, queryClient]);

  const {
    data: orders = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["orders", activeTab.toLowerCase()],
    queryFn: async () => {
      const params =
        activeTab.toLowerCase() !== "all"
          ? `?status=${encodeURIComponent(activeTab)}`
          : "";
      const { data } = await api.get<{ orders: Order[] }>(`/orders${params}`);
      return data.orders;
    },
  });

  useEffect(() => {
    if (isError) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Failed to load orders";
      toast.error(message);
    }
  }, [isError, error]);

  return (
    <div className="min-h-screen bg-[#fbf9f5] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="section-title">My Orders</h1>
          <p className="section-subtitle">
            Track and review your recent grocery deliveries
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2.5 mb-8 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => {
            const isActive = activeTab.toLowerCase() === tab.toLowerCase();
            return (
              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`order-tab-btn ${isActive ? "active" : "inactive"}`}
              >
                {tab.toLowerCase() === "all" ? "All Orders" : tab}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <Loading />
        ) : orders.length === 0 ? (
          <div className="grocery-card max-w-md mx-auto text-center py-14 my-8">
            <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
              <PackageIcon className="size-8" />
            </div>
            <h2 className="text-lg font-bold text-[#0e1e15] mb-1.5">
              No orders yet
            </h2>
            <p className="text-sm text-[#6e7f75] mb-6">
              Start shopping to see your orders here
            </p>
            <Link to="/products" className="btn-primary !py-2.5 !px-6 text-sm">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="order-card group animate-fade-in"
              >
                {/* Top Row: ID, Date, Status */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm sm:text-base font-extrabold text-[#0f3822]">
                      Order #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-[#6e7f75]">
                      <CalendarIcon className="size-3.5" />
                      <span className="text-xs font-medium">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${
                        statusColors[order.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status}
                    </span>
                    <ChevronRightIcon className="size-4 text-[#9aaba1] group-hover:text-[#108942] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Items Thumbnail Strip */}
                <div className="flex items-center gap-2.5 mb-4">
                  {order.items.slice(0, 4).map((item, i) => (
                    <div
                      key={i}
                      className="size-14 sm:size-16 rounded-xl bg-[#fbf9f5] border border-[#e8e3d8] p-1.5 flex-center overflow-hidden shrink-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ))}

                  {order.items.length > 4 && (
                    <div className="size-14 sm:size-16 rounded-xl bg-[#ebf7ee] border border-[#bbf0cd] flex-center text-xs font-bold text-[#0f3822] shrink-0">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                {/* Footer: Item Count & Total */}
                <div className="flex justify-between items-center pt-3 border-t border-[#f0ece3] text-sm">
                  <span className="text-xs sm:text-sm font-medium text-[#6e7f75]">
                    {order.items.length} {order.items.length === 1 ? "item" : "items"}
                  </span>
                  <span className="text-base sm:text-lg font-extrabold text-[#0f3822]">
                    {currency}{order.total.toFixed(2)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;

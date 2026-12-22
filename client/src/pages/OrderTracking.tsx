import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Order } from "../types";
import Loading from "../components/Loading";
import { ArrowLeftIcon, MapPinIcon, PhoneIcon, ShoppingBagIcon } from "lucide-react";
import OrderOTP from "../components/OrderTracking/OrderOTP";
import LiveMap from "../components/OrderTracking/LiveMap";
import OrderTimeLine from "../components/OrderTracking/OrderTimeLine";
import api from "../config/api";

const OrderTracking = () => {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: order = null,
    isLoading: loading,
    isError,
  } = useQuery({
    queryKey: ["order", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<{ order: Order }>(`/orders/${id}`);
      return data.order;
    },
  });

  useEffect(() => {
    if (isError) {
      navigate("/orders");
    }
  }, [isError, navigate]);

  const shouldPollLocation = Boolean(
    order && !["Delivered", "Cancelled", "Placed"].includes(order.status)
  );

  const { data: locationData } = useQuery({
    queryKey: ["order-location", id],
    enabled: shouldPollLocation,
    refetchInterval: 10000,
    queryFn: async () => {
      const { data } = await api.get<{
        liveLocation?: { lat: number; lng: number; updatedAt?: string };
        status?: string;
      }>(`/orders/${id}/location`);
      return data;
    },
  });

  useEffect(() => {
    if (locationData?.status && order && locationData.status !== order.status) {
      queryClient.invalidateQueries({ queryKey: ["order", id] });
    }
  }, [locationData?.status, order, id, queryClient]);

  const liveLocation =
    locationData?.liveLocation?.lat &&
    locationData?.liveLocation?.lng &&
    locationData.liveLocation.updatedAt
      ? {
          lat: locationData.liveLocation.lat,
          lng: locationData.liveLocation.lng,
        }
      : null;

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen pb-20 bg-[#fbf9f5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#6e7f75] hover:text-[#0f3822] mb-6 transition-colors group"
        >
          <ArrowLeftIcon className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Orders</span>
        </button>

        {/* Order Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-[#e8e3d8]">
          <div>
            <h1 className="section-title">
              Order #{order.id.slice(-8).toUpperCase()}
            </h1>
            <p className="section-subtitle">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <span
            className={`px-4 py-1.5 text-xs sm:text-sm font-bold rounded-full w-fit capitalize ${
              order.status === "Delivered"
                ? "bg-[#ebf7ee] text-[#0f3822] border border-[#bbf0cd]"
                : order.status === "Cancelled"
                ? "bg-red-50 text-red-600 border border-red-200"
                : "bg-[#fff4ed] text-[#ea580c] border border-[#fed7aa]"
            }`}
          >
            {order.status}
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column: OTP, Map, Timeline, Delivery Partner */}
          <div className="lg:col-span-2 space-y-6">
            <OrderOTP order={order} />

            <LiveMap order={order} liveLocation={liveLocation} />

            <OrderTimeLine order={order} />

            {order?.deliveryPartner &&
              order.status !== "Delivered" &&
              order.status !== "Cancelled" && (
                <div className="tracking-card flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="size-12 rounded-full bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center shadow-xs shrink-0">
                      <span className="text-white font-bold text-base">
                        {order.deliveryPartner.name.charAt(0)}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#0e1e15]">
                        {order.deliveryPartner.name}
                      </p>
                      <p className="text-xs font-medium text-[#6e7f75] capitalize">
                        {order.deliveryPartner.vehicleType} Delivery Partner
                      </p>
                    </div>
                  </div>

                  <a
                    href={`tel:${order.deliveryPartner.phone}`}
                    aria-label="Call delivery partner"
                    className="size-10 rounded-xl bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] hover:bg-[#108942] hover:text-white flex-center transition-all"
                  >
                    <PhoneIcon className="size-4" />
                  </a>
                </div>
              )}
          </div>

          {/* Right Column: Delivery Address & Order Summary */}
          <div className="space-y-6">
            {/* Delivery Address */}
            <div className="tracking-card">
              <h3 className="text-sm font-bold text-[#0e1e15] mb-3 flex items-center gap-2">
                <div className="size-7 rounded-lg bg-[#ebf7ee] text-[#108942] flex-center shrink-0">
                  <MapPinIcon className="size-4" />
                </div>
                <span>Delivery Address</span>
              </h3>
              <p className="text-sm text-[#3c4c42] leading-relaxed">
                <span className="font-semibold text-[#0f3822] block mb-0.5">
                  {order?.shippingAddress.label}
                </span>
                {order.shippingAddress.address}
                <br />
                {order?.shippingAddress.city}, {order?.shippingAddress.state}{" "}
                {order?.shippingAddress.zip}
              </p>
            </div>

            {/* Order Items & Totals */}
            <div className="tracking-card">
              <h3 className="text-sm font-bold text-[#0e1e15] mb-4 flex items-center gap-2">
                <div className="size-7 rounded-lg bg-[#ebf7ee] text-[#108942] flex-center shrink-0">
                  <ShoppingBagIcon className="size-4" />
                </div>
                <span>Items ({order?.items.length})</span>
              </h3>

              <div className="space-y-3">
                {order?.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="size-12 rounded-xl bg-[#fbf9f5] border border-[#e8e3d8] p-1 flex-center shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0e1e15] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs font-medium text-[#6e7f75]">
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <span className="text-sm font-bold text-[#0f3822]">
                      {currency}{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[#f0ece3] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6e7f75]">Subtotal</span>
                  <span className="font-semibold text-[#0e1e15]">
                    {currency}{order?.subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#6e7f75]">Delivery</span>
                  <span>
                    {order?.deliveryFee === 0 ? (
                      <span className="badge-fresh !py-0.5 !px-2 text-[11px]">
                        Free
                      </span>
                    ) : (
                      <span className="font-semibold text-[#0e1e15]">
                        {currency}{order?.deliveryFee.toFixed(2)}
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#6e7f75]">Tax</span>
                  <span className="font-semibold text-[#0e1e15]">
                    {currency}{order?.tax.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-[#e8e3d8] text-base font-extrabold text-[#0f3822]">
                  <span>Total</span>
                  <span>
                    {currency}{order?.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;

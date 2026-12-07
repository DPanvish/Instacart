import {
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";
import type { Order } from "../../types";
import { statusColors } from "../../assets/assets";

interface DeliveryOrderCardProps {
  order: Order;
  tab: "active" | "completed";
  handleUpdateStatus: (orderId: string, status: string) => void;
  setOtpModal: (orderId: string) => void;
  setCancelModal: (orderId: string) => void;
}

export default function DeliveryOrderCard({
  order,
  tab,
  handleUpdateStatus,
  setOtpModal,
  setCancelModal,
}: DeliveryOrderCardProps) {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

  const user =
    typeof order.user === "object"
      ? order.user
      : { name: "Customer", email: "", phone: "" };

  return (
    <div key={order._id} className="delivery-order-card animate-fade-in">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#f0ece3] flex items-center justify-between bg-[#fbf9f5]/60">
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono font-bold text-[#0f3822]">
            #{order._id.slice(-6).toUpperCase()}
          </span>
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${
              statusColors[order.status] || "bg-zinc-100 text-zinc-600"
            }`}
          >
            {order.status}
          </span>
        </div>
        <span className="text-base font-extrabold text-[#0f3822]">
          {currency}{order.total.toFixed(2)}
        </span>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-3">
        {/* Customer */}
        <div className="flex items-center gap-3 text-sm">
          <div className="size-9 rounded-full bg-gradient-to-tr from-[#0f3822] to-[#16a34a] text-white flex-center shrink-0">
            <span className="text-xs font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-bold text-[#0e1e15]">{user.name}</p>
            {user.phone && (
              <p className="text-xs text-[#6e7f75] flex items-center gap-1 mt-0.5">
                <PhoneIcon className="size-3 text-[#108942]" /> {user.phone}
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="flex items-start gap-2.5 text-sm text-[#3c4c42] bg-[#fbf9f5] p-3 rounded-xl border border-[#f0ece3]">
          <MapPinIcon className="size-4 text-[#108942] shrink-0 mt-0.5" />
          <p className="leading-snug">
            {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.zip}
          </p>
        </div>

        {/* Items count */}
        <p className="text-xs font-medium text-[#6e7f75]">
          {order.items.length} item{order.items.length > 1 ? "s" : ""} •{" "}
          <span className="font-semibold text-[#0e1e15]">
            {order.paymentMethod.toUpperCase()}
          </span>
        </p>
      </div>

      {/* Actions */}
      {tab === "active" && (
        <div className="px-5 py-3.5 border-t border-[#f0ece3] flex flex-wrap gap-2 bg-[#fbf9f5]/40">
          {(order.status === "Assigned" || order.status === "Packed") && (
            <button
              type="button"
              onClick={() =>
                handleUpdateStatus(
                  order._id,
                  order.status === "Assigned" ? "Packed" : "Out for Delivery"
                )
              }
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-blue-50 text-blue-700 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors flex items-center gap-1.5"
            >
              <TruckIcon className="size-4" />
              {order.status === "Assigned" ? "Mark Packed" : "Out for Delivery"}
            </button>
          )}

          {order.status === "Out for Delivery" && (
            <button
              type="button"
              onClick={() => setOtpModal(order._id)}
              className="btn-secondary !py-2 !px-4 !text-xs sm:!text-sm"
            >
              <CheckCircleIcon className="size-4" />
              <span>Mark Delivered</span>
            </button>
          )}

          {order.status !== "Delivered" && order.status !== "Cancelled" && (
            <button
              type="button"
              onClick={() => setCancelModal(order._id)}
              className="px-4 py-2 text-xs sm:text-sm font-semibold bg-red-50 text-red-600 border border-red-200 rounded-xl hover:bg-red-100 transition-colors flex items-center gap-1.5 ml-auto"
            >
              <XCircleIcon className="size-4" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      )}

      {tab === "completed" && (
        <div className="px-5 py-3 border-t border-[#f0ece3] bg-[#fbf9f5]/40">
          <p className="text-xs font-medium text-[#6e7f75] flex items-center gap-1.5">
            <ClockIcon className="size-3.5 text-[#108942]" />
            {new Date(order.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      )}
    </div>
  );
}

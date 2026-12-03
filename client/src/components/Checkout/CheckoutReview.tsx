import { CheckIcon, TruckIcon } from "lucide-react";
import type { Address, CartItem } from "../../types";

interface CheckoutReviewProps {
  address: Address;
  items: CartItem[];
  handlePlaceOrder: () => void;
  loading: boolean;
  total: number;
}

export default function CheckoutReview({
  address,
  items,
  handlePlaceOrder,
  loading,
  total,
}: CheckoutReviewProps) {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

  return (
    <div className="checkout-card animate-fade-in">
      <h2 className="text-lg font-extrabold text-[#0e1e15] mb-5 flex items-center gap-2.5">
        <div className="size-8 rounded-lg bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
          <CheckIcon className="size-4" />
        </div>
        <span>Review Your Order</span>
      </h2>

      {/* Delivery Info */}
      <div className="mb-5 p-4 bg-[#fbf9f5] border border-[#e8e3d8] rounded-2xl">
        <div className="flex items-center gap-2 mb-1.5">
          <TruckIcon className="size-4 text-[#108942]" />
          <span className="text-sm font-bold text-[#0f3822]">
            Delivery Address
          </span>
        </div>
        <p className="text-sm text-[#3c4c42] leading-relaxed">
          <span className="font-semibold text-[#0e1e15]">{address.label}</span>{" "}
          — {address.address}, {address.city}, {address.state} {address.zip}
        </p>
      </div>

      {/* Items */}
      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <div
            key={item.product._id}
            className="flex items-center gap-3.5 py-2 border-b border-[#f0ece3] last:border-b-0"
          >
            <div className="size-12 rounded-xl bg-[#fbf9f5] border border-[#e8e3d8] p-1 flex-center shrink-0 overflow-hidden">
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0e1e15] truncate">
                {item.product.name}
              </p>
              <p className="text-xs font-medium text-[#6e7f75]">
                Qty: {item.quantity}
              </p>
            </div>

            <span className="text-sm font-extrabold text-[#0f3822]">
              {currency}{(item.product.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handlePlaceOrder}
        disabled={loading}
        className="btn-accent w-full !py-3.5"
      >
        {loading
          ? "Placing Order..."
          : `Place Order — ${currency}${total.toFixed(2)}`}
      </button>
    </div>
  );
}

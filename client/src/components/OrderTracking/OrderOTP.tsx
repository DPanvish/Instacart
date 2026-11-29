import { KeyRoundIcon } from "lucide-react";
import type { Order } from "../../types";

export default function OrderOTP({ order }: { order: Order }) {
  const showOtp =
    order.deliveryOtp &&
    ["Assigned", "Packed", "Out for Delivery"].includes(order.status);
  if (!showOtp) return null;

  return (
    <div className="tracking-otp-card">
      <div className="absolute -top-12 -right-12 size-40 bg-emerald-400/15 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex items-center gap-3 mb-4">
        <div className="size-10 rounded-xl bg-white/15 border border-white/20 flex-center shrink-0">
          <KeyRoundIcon className="size-5 text-emerald-300" />
        </div>
        <div>
          <h3 className="font-bold text-base text-white">Delivery OTP</h3>
          <p className="text-xs text-white/75">
            Share this code with your delivery partner
          </p>
        </div>
      </div>

      <div className="relative z-10 flex gap-2.5 mt-2">
        {order.deliveryOtp.split("").map((digit: string, i: number) => (
          <div key={i} className="tracking-otp-digit">
            {digit}
          </div>
        ))}
      </div>
    </div>
  );
}

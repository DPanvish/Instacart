import { ChevronRightIcon, CreditCardIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

interface CheckoutPaymentProps {
  setStep: Dispatch<SetStateAction<string>>;
  paymentMethod: string;
  setPaymentMethod: Dispatch<SetStateAction<string>>;
}

export default function CheckoutPayment({
  setStep,
  paymentMethod,
  setPaymentMethod,
}: CheckoutPaymentProps) {
  return (
    <div className="checkout-card animate-fade-in">
      <h2 className="text-lg font-extrabold text-[#0e1e15] mb-5 flex items-center gap-2.5">
        <div className="size-8 rounded-lg bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
          <CreditCardIcon className="size-4" />
        </div>
        <span>Payment Method</span>
      </h2>

      <div className="space-y-3">
        {[
          {
            value: "card",
            label: "Credit / Debit Card",
            desc: "Pay securely with your card",
          },
          {
            value: "cash",
            label: "Cash on Delivery",
            desc: "Pay when you receive your groceries",
          },
        ].map((method) => {
          const isSelected = paymentMethod === method.value;
          return (
            <label
              key={method.value}
              className={`checkout-select-card flex items-center gap-4 ${
                isSelected ? "selected" : "unselected"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={method.value}
                checked={isSelected}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="size-4 accent-[#108942] cursor-pointer"
              />
              <div>
                <p className="text-sm font-bold text-[#0e1e15]">
                  {method.label}
                </p>
                <p className="text-xs text-[#6e7f75] mt-0.5">{method.desc}</p>
              </div>
            </label>
          );
        })}
      </div>

      <div className="pt-4 mt-6 border-t border-[#f0ece3] flex justify-end">
        <button
          type="button"
          onClick={() => {
            setStep("review");
            scrollTo(0, 0);
          }}
          className="btn-primary"
        >
          <span>Review Order</span>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

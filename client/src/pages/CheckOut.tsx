import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import type { Address } from "../types";
import {
  ArrowLeft,
  CheckIcon,
  ChevronRightIcon,
  CreditCardIcon,
  MapPinIcon,
  ShoppingBagIcon,
} from "lucide-react";
import CheckoutAddress from "../components/Checkout/CheckoutAddress";
import CheckoutPayment from "../components/Checkout/CheckoutPayment";
import CheckoutReview from "../components/Checkout/CheckoutReview";
import api from "../config/api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const CheckOut = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

  const { items, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [step, setStep] = useState("address");
  const [address, setAddress] = useState<Address>(() => {
    if (user?.addresses?.length) {
      const defaultAddr =
        user.addresses.find((a) => a.isDefault) || user.addresses[0];
      return {
        id: defaultAddr.id,
        label: defaultAddr.label,
        address: defaultAddr.address,
        city: defaultAddr.city,
        state: defaultAddr.state,
        zip: defaultAddr.zip,
        isDefault: defaultAddr.isDefault,
        lat: defaultAddr.lat,
        lng: defaultAddr.lng,
      };
    }

    return {
      id: "",
      label: "Home",
      address: "",
      city: "",
      state: "",
      zip: "",
      isDefault: false,
      lat: 0,
      lng: 0,
    };
  });
  const [paymentMethod, setPaymentMethod] = useState("card");

  const deliveryFee = cartTotal > 20 ? 0 : 1.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + deliveryFee + tax;

  const steps: { key: string; label: string; icon: typeof MapPinIcon }[] = [
    { key: "address", label: "Address", icon: MapPinIcon },
    { key: "payment", label: "Payment", icon: CreditCardIcon },
    { key: "review", label: "Review", icon: CheckIcon },
  ];

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      const orderData = {
        items: items.map((item) => ({
          product: item.product.id,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        paymentMethod,
      };
      const { data } = await api.post<{ url?: string; order: { id: string } }>(
        "/orders",
        orderData
      );
      return data;
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
        return;
      }

      clearCart();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order placed successfully!");
      navigate(`/orders/${data.order.id}`);
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Failed to place order";
      toast.error(message);
    },
    onSettled: () => {
      scrollTo(0, 0);
    },
  });

  const loading = placeOrderMutation.isPending;

  const handlePlaceOrder = () => {
    placeOrderMutation.mutate();
  };

  if (items.length == 0) {
    return (
      <div className="min-h-screen bg-[#fbf9f5] flex-center px-4">
        <div className="grocery-card max-w-md w-full text-center py-12">
          <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
            <ShoppingBagIcon className="size-8" />
          </div>
          <h2 className="text-xl font-bold text-[#0e1e15] mb-1.5">
            Your cart is empty
          </h2>
          <p className="text-sm text-[#6e7f75] mb-6">
            Add some fresh groceries to checkout
          </p>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="btn-primary !py-2.5 !px-6 text-sm"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f5] pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#6e7f75] hover:text-[#0f3822] mb-6 transition-colors group"
        >
          <ArrowLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back</span>
        </button>

        {/* Page Title */}
        <div className="mb-6">
          <h1 className="section-title">Checkout</h1>
          <p className="section-subtitle">
            Complete your order in a few quick steps
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto no-scrollbar pb-1">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setStep(s.key)}
                className={`checkout-step-btn ${
                  step === s.key ? "active" : "inactive"
                }`}
              >
                <s.icon className="size-4" />
                <span>{s.label}</span>
              </button>
              {i < steps.length - 1 && (
                <ChevronRightIcon className="size-4 text-[#cbd5cf]" />
              )}
            </div>
          ))}
        </div>

        {/* Main Grid: Active Step + Order Summary */}
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            {step === "address" && (
              <CheckoutAddress
                address={address}
                setAddress={setAddress}
                setStep={setStep}
                user={user}
              />
            )}
            {step === "payment" && (
              <CheckoutPayment
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                setStep={setStep}
              />
            )}
            {step === "review" && (
              <CheckoutReview
                address={address}
                items={items}
                handlePlaceOrder={handlePlaceOrder}
                loading={loading}
                total={total}
              />
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="checkout-card lg:sticky lg:top-24">
            <h3 className="text-base font-extrabold text-[#0e1e15] mb-4 pb-3 border-b border-[#f0ece3]">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#6e7f75]">
                  Subtotal ({items.length}{" "}
                  {items.length === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold text-[#0e1e15]">
                  {currency}{cartTotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#6e7f75]">Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="badge-fresh !py-0.5 !px-2 text-[11px]">
                      Free
                    </span>
                  ) : (
                    <span className="font-semibold text-[#0e1e15]">
                      {currency}{deliveryFee.toFixed(2)}
                    </span>
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#6e7f75]">Estimated Tax</span>
                <span className="font-semibold text-[#0e1e15]">
                  {currency}{tax.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-[#e8e3d8] text-base font-extrabold text-[#0f3822]">
                <span>Total</span>
                <span>
                  {currency}{total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckOut;

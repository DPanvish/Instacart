import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BikeIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react";
import { heroSectionData } from "../assets/assets";

export default function SelectLogin() {
  return (
    <div className="min-h-screen flex bg-[#fbf9f5]">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0f3822] via-[#0b2b1a] to-[#071e14] relative items-center justify-center overflow-hidden text-white">
        <div className="absolute -top-28 -left-28 size-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -right-28 size-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <img
          src={heroSectionData.hero_image}
          alt=""
          className="absolute inset-0 object-cover w-full h-full opacity-15 mix-blend-overlay pointer-events-none"
        />

        <div className="relative z-10 text-center px-12 max-w-lg animate-fade-in">
          <span className="badge-glass-dark mb-6">
            <TruckIcon className="size-3.5 text-emerald-300" />
            Instacart Portal
          </span>
          <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
            Fresh groceries,{" "}
            <span className="font-serif italic text-emerald-300 font-normal block">
              delivered fast.
            </span>
          </h2>
          <p className="text-white/70 text-lg max-w-sm mx-auto leading-relaxed">
            Choose how you'd like to sign in to your account.
          </p>
        </div>
      </div>

      {/* Right Selection Panel */}
      <div className="flex-1 flex-center px-4 py-12 bg-[#fbf9f5]">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <div className="size-11 rounded-2xl bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center text-white shadow-md shadow-emerald-950/20">
                <ShoppingBagIcon className="size-6" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-[#0f3822]">
                Instacart<span className="text-[#f97316]">.</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0e1e15] mb-2 tracking-tight">
              Choose Your Portal
            </h1>
            <p className="text-sm text-[#6e7f75]">
              Select your role to continue to sign in
            </p>
          </div>

          <div className="space-y-4">
            {/* Customer / Admin Login Card */}
            <Link
              to="/login"
              className="grocery-card !p-5 flex items-center gap-4 group hover:border-[#108942] transition-all"
            >
              <div className="size-12 rounded-2xl bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0 group-hover:scale-105 transition-transform">
                <ShoppingBagIcon className="size-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-extrabold text-[#0e1e15]">
                  Customer / Admin Login
                </h2>
                <p className="text-xs text-[#6e7f75] mt-0.5">
                  Shop groceries, track orders, or manage the store
                </p>
              </div>
              <ArrowRightIcon className="size-5 text-[#6e7f75] group-hover:text-[#108942] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            {/* Delivery Partner Login Card */}
            <Link
              to="/delivery/login"
              className="grocery-card !p-5 flex items-center gap-4 group hover:border-[#f97316] transition-all"
            >
              <div className="size-12 rounded-2xl bg-[#fff4ed] border border-[#fed7aa] text-[#ea580c] flex-center shrink-0 group-hover:scale-105 transition-transform">
                <BikeIcon className="size-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-extrabold text-[#0e1e15]">
                  Delivery Partner Login
                </h2>
                <p className="text-xs text-[#6e7f75] mt-0.5">
                  View assigned deliveries and update live order status
                </p>
              </div>
              <ArrowRightIcon className="size-5 text-[#6e7f75] group-hover:text-[#ea580c] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6e7f75] hover:text-[#0f3822] transition-colors"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Back to Storefront</span>
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-[#e8e3d8] flex items-center justify-center gap-2 text-[11px] text-[#9aaba1]">
            <ShieldCheckIcon className="size-3.5 text-emerald-600" />
            <span>256-Bit SSL Encrypted • Secure Sign In</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { type FormEvent, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { BikeIcon, LockIcon, MailIcon, TruckIcon } from "lucide-react";
import { heroSectionData } from "../../assets/assets";
import type { DeliveryPartner } from "../../types";
import api from "../../config/api";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

export default function DeliveryLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await api.post<{
        partner: DeliveryPartner;
        token: string;
      }>("/delivery/login", credentials);
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem("delivery_partner", JSON.stringify(data.partner));
      localStorage.setItem("delivery_token", data.token);
      toast.success("Login successful");
      navigate("/delivery");
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Login failed";
      toast.error(message);
    },
  });

  const loading = loginMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  useEffect(() => {
    if (localStorage.getItem("delivery_token")) {
      navigate("/delivery");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex bg-[#fbf9f5]">
      {/* Left Side */}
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
            Partner Network
          </span>
          <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
            Delivery Partner{" "}
            <span className="font-serif italic text-emerald-300 font-normal block">
              Portal
            </span>
          </h2>
          <p className="text-white/70 text-lg max-w-sm mx-auto leading-relaxed">
            Manage your deliveries and keep customers happy.
          </p>
        </div>
      </div>

      {/* Right Side Form */}
      <div className="flex-1 flex-center px-4 py-12 bg-[#fbf9f5]">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <div className="size-11 rounded-2xl bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center text-white shadow-md shadow-emerald-950/20">
                <BikeIcon className="size-6" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-[#0f3822]">
                Instacart<span className="text-[#f97316]">.</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0e1e15] mb-2 tracking-tight">
              Delivery Partner Login
            </h1>
            <p className="text-sm text-[#6e7f75]">
              Sign in to manage your deliveries
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grocery-card !p-7 sm:!p-8 space-y-5"
          >
            <div>
              <label className="grocery-label">Email</label>
              <div className="grocery-input-wrapper">
                <MailIcon className="grocery-input-icon" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="grocery-input with-leading-icon"
                  placeholder="partner@example.com"
                />
              </div>
            </div>

            <div>
              <label className="grocery-label">Password</label>
              <div className="grocery-input-wrapper">
                <LockIcon className="grocery-input-icon" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="grocery-input with-leading-icon"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6e7f75]">
            Customer or Admin?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#108942] hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

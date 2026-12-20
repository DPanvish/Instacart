import { useEffect } from "react";
import type { Product } from "../types";
import { useQuery } from "@tanstack/react-query";
import { Zap } from "lucide-react";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import axios from "axios";
import api from "../config/api";
import toast from "react-hot-toast";

const FlashDeals = () => {
  const {
    data: products = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["flash-deals"],
    queryFn: async () => {
      const { data } = await api.get<{ products: Product[] }>(
        "/products/flash-deals"
      );
      return data.products;
    },
  });

  useEffect(() => {
    if (isError) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Failed to load flash deals";
      toast.error(message);
    }
  }, [isError, error]);

  return (
    <div className="min-h-screen bg-[#fbf9f5]">
      {/* Flash Deals Hero Banner */}
      <div className="deals-hero-banner">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-24 -left-24 size-72 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 size-72 bg-white/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 text-center animate-fade-in">
          <span className="badge-glass-dark mb-4">
            <Zap className="size-3.5 fill-amber-300 text-amber-300" />
            Limited-Time Savings
          </span>

          <div className="flex-center gap-3 mb-3">
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
              Flash Deals
            </h1>
          </div>

          <p className="text-white/85 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Limited-time offers on your favorite organic products. Grab them before they're gone!
          </p>
        </div>
      </div>

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {loading ? (
          <Loading />
        ) : products.length === 0 ? (
          <div className="grocery-card text-center py-16 my-4">
            <div className="size-16 rounded-2xl bg-[#fff4ed] border border-[#fed7aa] text-[#ea580c] flex-center mx-auto mb-4">
              <Zap className="size-8" />
            </div>
            <h2 className="text-lg font-bold text-[#0e1e15] mb-1.5">
              No deals right now
            </h2>
            <p className="text-sm text-[#6e7f75]">
              Check back soon for amazing offers!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {products.map(
              (product) =>
                product.stock > 0 && (
                  <ProductCard key={product.id} product={product} />
                )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlashDeals;

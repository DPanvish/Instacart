import { useEffect } from "react";
import type { Product } from "../types";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Home, Search } from "lucide-react";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import api from "../config/api";
import toast from "react-hot-toast";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const {
    data: products = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["search-products", query],
    enabled: Boolean(query),
    queryFn: async () => {
      const { data } = await api.get<{ products: Product[] }>(
        `/products?search=${encodeURIComponent(query)}`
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
        : "Search failed";
      toast.error(message);
    }
  }, [isError, error]);

  return (
    <div className="min-h-screen bg-[#fbf9f5] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="breadcrumb-nav">
          <Link to="/" className="breadcrumb-link" aria-label="Home">
            <Home className="size-4" />
          </Link>
          <span className="text-[#cbd5cf]">/</span>
          <span className="text-[#0f3822] font-semibold">Search Results</span>
        </nav>

        {/* Header */}
        <div className="mb-8 pb-5 border-b border-[#e8e3d8]">
          <h1 className="section-title">
            Results for{" "}
            <span className="text-[#108942]">"{query}"</span>
          </h1>
          <p className="section-subtitle">
            {loading ? "Searching..." : `${products.length} items found`}
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <Loading />
        ) : products.length === 0 ? (
          <div className="grocery-card max-w-md mx-auto text-center py-14 my-8">
            <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
              <Search className="size-8" />
            </div>
            <h2 className="text-lg font-bold text-[#0e1e15] mb-1.5">
              No results found
            </h2>
            <p className="text-sm text-[#6e7f75] mb-6 max-w-sm mx-auto">
              We couldn't find any products matching "{query}". Try a different
              search term.
            </p>
            <Link to="/products" className="btn-primary !py-2.5 !px-6 text-sm">
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;

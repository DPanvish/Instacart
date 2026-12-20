import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import type { Product } from "../types";
import Loading from "../components/Loading";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  HomeIcon,
  LeafIcon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  StarIcon,
} from "lucide-react";
import DummyReviewsSection from "../assets/DummyReviewsSection";
import ProductCard from "../components/ProductCard";
import api from "../config/api";

const ProductPage = () => {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, updateQuantity, removeFromCart } = useCart();
  const [quantityState, setQuantityState] = useState<{
    id: string | undefined;
    qty: number;
  }>({ id, qty: 1 });

  const localQuantity = quantityState.id === id ? quantityState.qty : 1;
  const setLocalQuantity = (qty: number) => setQuantityState({ id, qty });

  const {
    data,
    isLoading: loading,
    isError,
  } = useQuery({
    queryKey: ["product", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data: productData } = await api.get<{ product: Product }>(
        `/products/${id}`
      );
      const { data: relatedData } = await api.get<{ products: Product[] }>(
        `/products?category=${productData.product.category}`
      );
      return {
        product: productData.product,
        relatedProducts: relatedData.products.filter((p) => p.id !== id),
      };
    },
  });

  useEffect(() => {
    if (isError) {
      navigate("/products");
    }
  }, [isError, navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const product = data?.product ?? null;
  const relatedProducts = data?.relatedProducts ?? [];

  if (loading) {
    return <Loading />;
  }

  if (!product) {
    return null;
  }

  const cartItem = items.find((item) => item.product.id === product.id);
  const inCart = !!cartItem;
  const displayQuantity = inCart ? cartItem.quantity : localQuantity;
  const categoryLabel = product.category.replace(/-/g, " ");

  const handleMinus = () => {
    if (inCart) {
      if (cartItem.quantity > 1) {
        updateQuantity(product.id, cartItem.quantity - 1);
      } else {
        removeFromCart(product.id);
      }
    } else {
      setLocalQuantity(Math.max(1, localQuantity - 1));
    }
  };

  const handlePlus = () => {
    if (inCart) {
      updateQuantity(product.id, cartItem.quantity + 1);
    } else {
      setLocalQuantity(localQuantity + 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="breadcrumb-nav">
          <Link to="/" className="breadcrumb-link" aria-label="Home">
            <HomeIcon className="size-4" />
          </Link>
          <span className="text-[#cbd5cf]">/</span>
          <Link to="/products" className="breadcrumb-link">
            Products
          </Link>
          <span className="text-[#cbd5cf]">/</span>
          <Link
            to={`/products?category=${product.category}`}
            className="breadcrumb-link capitalize"
          >
            {categoryLabel}
          </Link>
          <span className="text-[#cbd5cf]">/</span>
          <span className="text-[#0f3822] font-semibold truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>

        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#6e7f75] hover:text-[#0f3822] transition-colors group"
        >
          <ArrowLeftIcon className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back</span>
        </button>

        {/* Product Detail Showcase Card */}
        <div className="product-detail-card animate-fade-in">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Left Image Container */}
            <div className="product-detail-image-box">
              <img
                src={product.image}
                alt={product.name}
                className="max-h-[360px] w-auto object-contain drop-shadow-sm hover:scale-105 transition-transform duration-300"
              />

              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                {product.isOrganic && (
                  <span className="badge-fresh">
                    <LeafIcon className="size-3.5" />
                    Organic
                  </span>
                )}

                {product.discount > 0 && (
                  <span className="badge-discount !text-xs !px-2.5 !py-1">
                    {product.discount}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Right Product Details */}
            <div className="p-6 sm:p-8 lg:p-12 flex flex-col justify-center">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#108942] bg-[#ebf7ee] border border-[#bbf0cd] px-2.5 py-1 rounded-full mb-3 capitalize w-fit">
                {categoryLabel}
              </span>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0e1e15] tracking-tight leading-tight mb-3">
                {product.name}
              </h1>

              {/* Star Rating */}
              {product.rating > 0 && (
                <div className="flex items-center gap-2 mb-5">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon
                        key={star}
                        className={`size-4 ${
                          star <= Math.round(product.rating)
                            ? "text-amber-400 fill-amber-400"
                            : "text-[#e8e3d8]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-[#0e1e15]">
                    {product.rating}
                  </span>
                  <span className="text-sm text-[#6e7f75]">
                    ({product.reviewCount} reviews)
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-5 pb-5 border-b border-[#f0ece3]">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#0f3822] tracking-tight">
                  {currency}{product.price.toFixed(2)}
                </span>

                <span className="text-sm font-medium text-[#6e7f75]">
                  / {product.unit}
                </span>

                {product.originalPrice > product.price && (
                  <span className="text-lg text-[#9aaba1] line-through">
                    {currency}{product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-[#3c4c42] leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Stock Status */}
              <div className="mb-6">
                {product.stock > 0 ? (
                  <span className="badge-fresh">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    In Stock ({product.stock} available)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Quantity Stepper & Add to Cart */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="inline-flex items-center justify-between sm:justify-start bg-[#fbf9f5] border border-[#e8e3d8] rounded-xl p-1.5">
                  <button
                    type="button"
                    onClick={handleMinus}
                    aria-label="Decrease quantity"
                    className="size-9 rounded-lg bg-white border border-[#e8e3d8] hover:border-[#108942] hover:text-[#108942] flex-center text-[#0e1e15] transition-all active:scale-90"
                  >
                    <MinusIcon className="size-4" />
                  </button>

                  <span className="px-5 text-sm font-bold min-w-[44px] text-center text-[#0e1e15]">
                    {displayQuantity}
                  </span>

                  <button
                    type="button"
                    onClick={handlePlus}
                    aria-label="Increase quantity"
                    className="size-9 rounded-lg bg-white border border-[#e8e3d8] hover:border-[#108942] hover:text-[#108942] flex-center text-[#0e1e15] transition-all active:scale-90"
                  >
                    <PlusIcon className="size-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!inCart) addToCart(product, localQuantity);
                  }}
                  disabled={product.stock === 0}
                  className={`flex-1 py-3.5 font-semibold rounded-xl transition-all flex-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${
                    inCart ? "btn-secondary" : "btn-accent"
                  }`}
                >
                  {inCart ? (
                    <>
                      <CheckIcon className="size-4" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCartIcon className="size-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {product.reviewCount > 0 && <DummyReviewsSection product={product} />}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 mb-12">
            <div className="section-header">
              <div>
                <span className="badge-fresh mb-2">
                  You May Also Like
                </span>
                <h2 className="section-title">Related Products</h2>
                <p className="section-subtitle capitalize">
                  More fresh items from {categoryLabel}
                </p>
              </div>

              <Link
                to={`/products?category=${product.category}`}
                className="section-link group"
              >
                <span>View All</span>
                <ArrowRightIcon className="size-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {relatedProducts.slice(0, 5).map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductPage;

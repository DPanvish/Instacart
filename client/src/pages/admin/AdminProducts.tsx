import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { PlusIcon, EditIcon, XIcon } from "lucide-react";
import type { Product } from "../../types";
import Loading from "../../components/Loading";
import api from "../../config/api";
import toast from "react-hot-toast";

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export default function AdminProducts() {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";
  const queryClient = useQueryClient();

  const {
    data: products = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data } = await api.get<{ products: Product[] }>("/products");
      return data.products;
    },
  });

  useEffect(() => {
    if (isError) {
      toast.error(getErrorMessage(error, "Failed to load products"));
    }
  }, [isError, error]);

  const markOutOfStockMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/products/${id}`);
    },
    onSuccess: () => {
      toast.success("Product marked as out of stock");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to update product"));
    },
  });

  const handleMarkOutOfStock = (id: string, name: string) => {
    if (
      !window.confirm(
        `Are you sure you want to mark "${name}" as out of stock?`
      )
    ) {
      return;
    }

    markOutOfStockMutation.mutate(id);
  };

  if (loading) return <Loading />;

  return (
    <div className="admin-table-card">
      <div className="admin-table-header">
        <h2 className="text-xl font-extrabold text-[#0e1e15] tracking-tight">
          Products
        </h2>
        <Link
          to="/admin/products/new"
          className="btn-primary !py-2 !px-4 text-sm"
        >
          <PlusIcon className="size-4" />
          <span>Add Product</span>
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead>
            <tr className="border-b border-[#e8e3d8]">
              <th className="admin-table-th">Product</th>
              <th className="admin-table-th">Price</th>
              <th className="admin-table-th">Stock</th>
              <th className="admin-table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ece3]">
            {products.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-10 text-center text-[#6e7f75]"
                >
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-[#fbf9f5] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="size-12 rounded-xl bg-[#fbf9f5] border border-[#e8e3d8] p-1 flex-center shrink-0 overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-[#0e1e15]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#6e7f75] capitalize">
                          {product.category?.replace(/-/g, " ") ||
                            "Uncategorized"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 font-bold text-[#0f3822]">
                    {currency}{product.price.toFixed(2)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        product.stock > 0
                          ? "bg-[#ebf7ee] text-[#0f3822] border border-[#bbf0cd]"
                          : "bg-red-50 text-red-600 border border-red-200"
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        aria-label="Edit product"
                        className="p-2 text-[#6e7f75] hover:text-[#ea580c] bg-[#fbf9f5] border border-[#e8e3d8] hover:bg-[#fff4ed] hover:border-[#fed7aa] rounded-xl transition-colors"
                      >
                        <EditIcon className="size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkOutOfStock(product.id, product.name)
                        }
                        title="Mark Out of Stock"
                        className="p-2 text-[#6e7f75] hover:text-red-600 bg-[#fbf9f5] border border-[#e8e3d8] hover:bg-red-50 hover:border-red-200 rounded-xl transition-colors"
                      >
                        <XIcon className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

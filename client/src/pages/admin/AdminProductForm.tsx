import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ArrowLeftIcon } from "lucide-react";
import { categoriesData } from "../../assets/assets";
import type { Product } from "../../types";
import Loading from "../../components/Loading";
import api from "../../config/api";
import toast from "react-hot-toast";

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  image: string;
  category: string;
  unit: string;
  stock: string;
  isOrganic: boolean;
}

const emptyFormData: ProductFormState = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  image: "",
  category: "",
  unit: "",
  stock: "",
  isOrganic: false,
};

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [draft, setDraft] = useState<Partial<ProductFormState>>({});

  const {
    data: product,
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["product", id],
    enabled: isEdit,
    queryFn: async () => {
      const { data } = await api.get<{ product: Product }>(`/products/${id}`);
      return data.product;
    },
  });

  useEffect(() => {
    if (isError) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : "Failed to load data";
      toast.error(message);
    }
  }, [isError, error]);

  const baseFormData: ProductFormState = useMemo(() => {
    if (!isEdit || !product) return emptyFormData;
    return {
      name: product.name,
      description: product.description ?? "",
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : "",
      image: product.image,
      category: product.category,
      unit: product.unit ?? "",
      stock: product.stock != null ? product.stock.toString() : "",
      isOrganic: Boolean(product.isOrganic),
    };
  }, [isEdit, product]);

  const formData: ProductFormState = { ...baseFormData, ...draft };

  const setFormData = (next: ProductFormState) => {
    setDraft(next);
  };

  const saveProductMutation = useMutation({
    mutationFn: async () => {
      let finalImageUrl = formData.image;

      if (imageFile) {
        const formDataUpload = new FormData();
        formDataUpload.append("image", imageFile);
        const { data } = await api.post<{ url: string }>(
          "/upload",
          formDataUpload
        );
        finalImageUrl = data.url;
      }

      if (!finalImageUrl) {
        throw new Error("Please upload a product image");
      }

      const payload = {
        ...formData,
        image: finalImageUrl,
        price: Number(formData.price),
        originalPrice: formData.originalPrice
          ? Number(formData.originalPrice)
          : 0,
        stock: Number(formData.stock),
      };

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post("/products", payload);
      }
    },
    onSuccess: () => {
      toast.success(
        isEdit ? "Product updated successfully" : "Product created successfully"
      );
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: ["product", id] });
      }
      navigate("/admin/products");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error
        ? err.message
        : "Failed to save product";
      toast.error(message);
    },
  });

  const saving = saveProductMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveProductMutation.mutate();
  };

  return (
    <div className="admin-table-card">
      <div className="px-6 py-4 border-b border-[#e8e3d8] flex items-center gap-3.5">
        <Link
          to="/admin/products"
          aria-label="Back to products"
          className="p-2 bg-[#fbf9f5] border border-[#e8e3d8] hover:bg-[#ebf7ee] hover:border-[#bbf0cd] text-[#6e7f75] hover:text-[#108942] rounded-xl transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
        </Link>
        <h2 className="text-xl font-extrabold text-[#0e1e15] tracking-tight">
          {isEdit ? "Edit Product" : "New Product"}
        </h2>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="grocery-label">Name</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="grocery-input"
              />
            </div>

            <div>
              <label className="grocery-label">Category</label>
              <select
                required
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="grocery-input"
              >
                <option value="">Select a category</option>
                {categoriesData.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="grocery-label">Price ($)</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="grocery-input"
              />
            </div>

            <div>
              <label className="grocery-label">
                Original Price ($) - Optional
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, originalPrice: e.target.value })
                }
                className="grocery-input"
              />
            </div>

            <div>
              <label className="grocery-label">Unit</label>
              <input
                required
                type="text"
                placeholder="e.g., kg, piece, liter"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                className="grocery-input"
              />
            </div>

            <div>
              <label className="grocery-label">Stock</label>
              <input
                required
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: e.target.value })
                }
                className="grocery-input"
              />
            </div>

            <div className="md:col-span-2">
              <label className="grocery-label">Product Image</label>
              <div className="flex items-center gap-4">
                {(imageFile || formData.image) && (
                  <div className="size-16 rounded-xl border border-[#e8e3d8] bg-[#fbf9f5] p-1 flex-center overflow-hidden shrink-0">
                    <img
                      src={
                        imageFile
                          ? URL.createObjectURL(imageFile)
                          : formData.image
                      }
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                  className="grocery-input !py-2 file:mr-4 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#f97316] file:text-white hover:file:bg-[#ea580c] cursor-pointer"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="grocery-label">Description</label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="grocery-input resize-none"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                id="isOrganic"
                checked={formData.isOrganic}
                onChange={(e) =>
                  setFormData({ ...formData, isOrganic: e.target.checked })
                }
                className="size-4.5 accent-[#108942] rounded border-[#cbd5cf] cursor-pointer"
              />
              <label
                htmlFor="isOrganic"
                className="text-sm font-semibold text-[#0e1e15] cursor-pointer select-none"
              >
                Certified Organic
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-[#f0ece3] flex justify-end">
            <button
              disabled={saving}
              type="submit"
              className="btn-accent !px-8"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

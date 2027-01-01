import { type FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { PlusIcon, XIcon, TruckIcon, PhoneIcon, MailIcon } from "lucide-react";
import type { DeliveryPartner } from "../../types";
import api from "../../config/api";
import toast from "react-hot-toast";
import Loading from "../../components/Loading";

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export default function AdminDeliveryPartners() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    vehicleType: "bike",
  });

  const {
    data: partners = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-delivery-partners"],
    queryFn: async () => {
      const { data } = await api.get<{ partners: DeliveryPartner[] }>(
        "/admin/delivery-partners"
      );
      return data.partners;
    },
  });

  useEffect(() => {
    if (isError) {
      toast.error(getErrorMessage(error, "Failed"));
    }
  }, [isError, error]);

  const createPartnerMutation = useMutation({
    mutationFn: async (payload: typeof form) => {
      await api.post("/admin/delivery-partners", payload);
    },
    onSuccess: () => {
      toast.success("Partner onboarded successfully!");
      setShowForm(false);
      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        vehicleType: "bike",
      });
      queryClient.invalidateQueries({ queryKey: ["admin-delivery-partners"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed"));
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => {
      await api.put(`/admin/delivery-partners/${id}`, { isActive: !isActive });
      return isActive;
    },
    onSuccess: (wasActive) => {
      toast.success(wasActive ? "Partner deactivated" : "Partner activated");
      queryClient.invalidateQueries({ queryKey: ["admin-delivery-partners"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed"));
    },
  });

  const saving = createPartnerMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createPartnerMutation.mutate(form);
  };

  const toggleActive = (id: string, isActive: boolean) => {
    toggleActiveMutation.mutate({ id, isActive });
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-extrabold text-[#0e1e15] tracking-tight">
          Delivery Partners
        </h1>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="btn-primary !py-2 !px-4 text-sm"
        >
          <PlusIcon className="size-4" />
          <span>Add Partner</span>
        </button>
      </div>

      {/* Partners Grid */}
      {partners.length === 0 ? (
        <div className="grocery-card text-center py-16">
          <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
            <TruckIcon className="size-8" />
          </div>
          <p className="text-lg font-bold text-[#0e1e15] mb-1">
            No delivery partners
          </p>
          <p className="text-sm text-[#6e7f75]">
            Onboard your first partner to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {partners.map((p) => (
            <div
              key={p.id}
              className="grocery-card !p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center shrink-0">
                      <span className="text-white font-bold text-sm">
                        {p.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-[#0e1e15] text-sm">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#6e7f75] capitalize">
                        {p.vehicleType}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-full ${
                      p.isActive
                        ? "bg-[#ebf7ee] text-[#0f3822] border border-[#bbf0cd]"
                        : "bg-red-50 text-red-600 border border-red-200"
                    }`}
                  >
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-1.5 text-sm text-[#3c4c42] pt-2 border-t border-[#f0ece3]">
                  <p className="flex items-center gap-2">
                    <MailIcon className="size-3.5 text-[#108942] shrink-0" />
                    <span className="truncate">{p.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PhoneIcon className="size-3.5 text-[#108942] shrink-0" />
                    <span>{p.phone}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleActive(p.id, p.isActive)}
                className={`w-full py-2 text-xs font-semibold rounded-xl border transition-colors ${
                  p.isActive
                    ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                    : "bg-[#ebf7ee] text-[#0f3822] border-[#bbf0cd] hover:bg-[#dbf1e1]"
                }`}
              >
                {p.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Partner Modal */}
      {showForm && (
        <>
          <div
            className="cart-backdrop"
            onClick={() => setShowForm(false)}
          />
          <div className="fixed inset-0 z-50 flex-center p-4 pointer-events-none">
            <form
              onSubmit={handleSubmit}
              className="admin-modal-card max-w-lg animate-fade-in pointer-events-auto"
            >
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#f0ece3]">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-xl bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
                    <TruckIcon className="size-4" />
                  </div>
                  <h2 className="text-lg font-extrabold text-[#0e1e15]">
                    Onboard Delivery Partner
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-label="Close modal"
                  className="p-2 text-[#6e7f75] hover:text-[#0e1e15] hover:bg-[#f3efe6] rounded-xl transition-colors"
                >
                  <XIcon className="size-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="grocery-label">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="grocery-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="grocery-label">Email</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="grocery-input"
                    />
                  </div>
                  <div>
                    <label className="grocery-label">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      className="grocery-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="grocery-label">Phone</label>
                    <input
                      type="text"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="grocery-input"
                    />
                  </div>
                  <div>
                    <label className="grocery-label">Vehicle Type</label>
                    <select
                      value={form.vehicleType}
                      onChange={(e) =>
                        setForm({ ...form, vehicleType: e.target.value })
                      }
                      className="grocery-input"
                    >
                      <option value="bike">Bike</option>
                      <option value="scooter">Scooter</option>
                      <option value="car">Car</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full mt-6"
              >
                {saving ? "Creating..." : "Create Partner"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

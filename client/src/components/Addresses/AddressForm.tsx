import type { Dispatch, FormEvent, SetStateAction } from "react";
import { MapPinIcon, XIcon } from "lucide-react";

interface AddressFormState {
  label: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

interface AddressFormProps {
  resetForm: () => void;
  handleSubmit: (e: FormEvent) => void;
  form: AddressFormState;
  setForm: Dispatch<SetStateAction<AddressFormState>>;
  editingId: string | null;
  errors?: Partial<Record<keyof AddressFormState, string>>;
  clearFieldError?: (field: keyof AddressFormState) => void;
  saving?: boolean;
}

const AddressForm = ({
  resetForm,
  handleSubmit,
  form,
  setForm,
  editingId,
  errors = {},
  clearFieldError,
  saving = false,
}: AddressFormProps) => {
  return (
    <>
      <div className="cart-backdrop" />

      <div onClick={resetForm} className="fixed inset-0 z-50 flex-center p-4">
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
          noValidate
          className="address-modal animate-fade-in"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#f0ece3]">
            <div className="flex items-center gap-2.5">
              <div className="size-9 rounded-xl bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
                <MapPinIcon className="size-4" />
              </div>
              <h2 className="text-lg font-extrabold text-[#0e1e15] tracking-tight">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>
            </div>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close modal"
              className="p-2 text-[#6e7f75] hover:text-[#0e1e15] hover:bg-[#f3efe6] rounded-xl transition-colors"
            >
              <XIcon className="size-5" />
            </button>
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div>
              <label className="grocery-label">Label</label>
              <input
                type="text"
                placeholder="Home, Work, etc."
                maxLength={30}
                className={`grocery-input ${errors.label ? "!border-red-500" : ""}`}
                value={form.label}
                onChange={(e) => {
                  setForm({ ...form, label: e.target.value });
                  clearFieldError?.("label");
                }}
              />
              {errors.label && (
                <p className="text-xs text-red-600 mt-1">{errors.label}</p>
              )}
            </div>

            <div>
              <label className="grocery-label">Street Address</label>
              <input
                type="text"
                placeholder="123 Main Street"
                maxLength={200}
                className={`grocery-input ${errors.address ? "!border-red-500" : ""}`}
                value={form.address}
                onChange={(e) => {
                  setForm({ ...form, address: e.target.value });
                  clearFieldError?.("address");
                }}
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="grocery-label">City</label>
                <input
                  type="text"
                  placeholder="New York"
                  maxLength={60}
                  className={`grocery-input ${errors.city ? "!border-red-500" : ""}`}
                  value={form.city}
                  onChange={(e) => {
                    setForm({ ...form, city: e.target.value });
                    clearFieldError?.("city");
                  }}
                />
                {errors.city && (
                  <p className="text-xs text-red-600 mt-1">{errors.city}</p>
                )}
              </div>

              <div>
                <label className="grocery-label">State</label>
                <input
                  type="text"
                  placeholder="NY"
                  maxLength={60}
                  className={`grocery-input ${errors.state ? "!border-red-500" : ""}`}
                  value={form.state}
                  onChange={(e) => {
                    setForm({ ...form, state: e.target.value });
                    clearFieldError?.("state");
                  }}
                />
                {errors.state && (
                  <p className="text-xs text-red-600 mt-1">{errors.state}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-end">
              <div>
                <label className="grocery-label">Zip Code</label>
                <input
                  type="text"
                  placeholder="10001"
                  maxLength={10}
                  className={`grocery-input ${errors.zip ? "!border-red-500" : ""}`}
                  value={form.zip}
                  onChange={(e) => {
                    setForm({ ...form, zip: e.target.value });
                    clearFieldError?.("zip");
                  }}
                />
                {errors.zip && (
                  <p className="text-xs text-red-600 mt-1">{errors.zip}</p>
                )}
              </div>

              <div className="pb-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) =>
                      setForm({ ...form, isDefault: e.target.checked })
                    }
                    className="size-4 rounded accent-[#108942] border-[#cbd5cf] cursor-pointer"
                  />
                  <span className="text-sm font-medium text-[#3c4c42]">
                    Set as default
                  </span>
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full mt-6 disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Update Address"
              : "Save Address"}
          </button>
        </form>
      </div>
    </>
  );
};

export default AddressForm;

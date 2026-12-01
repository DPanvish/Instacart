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
}

const AddressForm = ({
  resetForm,
  handleSubmit,
  form,
  setForm,
  editingId,
}: AddressFormProps) => {
  return (
    <>
      <div className="cart-backdrop" />

      <div onClick={resetForm} className="fixed inset-0 z-50 flex-center p-4">
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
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
                required
                className="grocery-input"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>

            <div>
              <label className="grocery-label">Street Address</label>
              <input
                type="text"
                placeholder="123 Main Street"
                required
                className="grocery-input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="grocery-label">City</label>
                <input
                  type="text"
                  placeholder="New York"
                  required
                  className="grocery-input"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <div>
                <label className="grocery-label">State</label>
                <input
                  type="text"
                  placeholder="NY"
                  required
                  className="grocery-input"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-end">
              <div>
                <label className="grocery-label">Zip Code</label>
                <input
                  type="text"
                  placeholder="10001"
                  required
                  className="grocery-input"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                />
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

          <button type="submit" className="btn-primary w-full mt-6">
            {editingId ? "Update Address" : "Save Address"}
          </button>
        </form>
      </div>
    </>
  );
};

export default AddressForm;

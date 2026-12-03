import { ChevronRightIcon, MapPinIcon, PlusIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { Link } from "react-router-dom";
import type { Address } from "../../types";

interface CheckoutAddressProps {
  user?: { addresses?: Address[] } | null;
  address: Address;
  setAddress: Dispatch<SetStateAction<Address>>;
  setStep: Dispatch<SetStateAction<string>>;
}

const CheckoutAddress = ({
  user,
  address,
  setAddress,
  setStep,
}: CheckoutAddressProps) => {
  return (
    <div className="checkout-card animate-fade-in">
      <h2 className="text-lg font-extrabold text-[#0e1e15] mb-5 flex items-center gap-2.5">
        <div className="size-8 rounded-lg bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
          <MapPinIcon className="size-4" />
        </div>
        <span>Delivery Address</span>
      </h2>

      {user?.addresses && user.addresses.length > 0 && (
        <div className="mb-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#6e7f75] mb-3">
            Saved Addresses
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {user.addresses.map((addr) => {
              const isSelected =
                address.label === addr.label && address.address === addr.address;
              return (
                <div
                  key={addr._id || addr.label}
                  onClick={() => setAddress(addr)}
                  className={`checkout-select-card ${
                    isSelected ? "selected" : "unselected"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <MapPinIcon className="size-4 text-[#108942] shrink-0" />
                    <span className="font-bold text-[#0e1e15] text-sm">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="badge-carrot !py-0.5 !px-2 text-[10px] ml-auto">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#3c4c42] truncate">
                    {addr.address}
                  </p>
                  <p className="text-xs text-[#6e7f75] mt-0.5">
                    {addr.city}, {addr.state} {addr.zip}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#f0ece3]">
        <Link to="/addresses" className="btn-outline">
          <PlusIcon className="size-4 text-[#108942]" />
          <span>Add New Address</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setStep("payment");
            scrollTo(0, 0);
          }}
          disabled={!address.address || !address.city}
          className="btn-primary ml-auto"
        >
          <span>Continue to Payment</span>
          <ChevronRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
};

export default CheckoutAddress;

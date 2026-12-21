import { CheckIcon, MapPinIcon, PencilIcon, Trash2Icon } from "lucide-react";
import type { Address } from "../../types";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import toast from "react-hot-toast";

interface AddressCardProps {
  addr: Address;
  onEditHandler: (addr: Address) => void;
  setAddresses: (addresses: Address[]) => void;
}

const AddressCard = ({ addr, onEditHandler, setAddresses }: AddressCardProps) => {

  const {updateUser} = useAuth();

  const handleDelete = async (id: string) => {
    try{
      const confirm = window.confirm("Are you sure you want to delete this address?");

      if(!confirm){
        return;
      }

      const {data} = await api.delete(`/addresses/${id}`);
      setAddresses(data.addresses);

      updateUser({addresses:data.addresses});
      toast.success("Address removed")
    }catch(error: any){
      toast.error(error.response?.data?.message || error?.message);
    }
  };

  return (
    <div key={addr.id} className="address-card animate-fade-in">
      <div className="flex gap-4">
        <div className="address-icon-box">
          <MapPinIcon className="size-5" />
        </div>

        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <p className="text-sm sm:text-base font-bold text-[#0e1e15]">
              {addr.label}
            </p>
            {addr.isDefault && (
              <span className="badge-fresh !py-0.5 !px-2 text-[11px]">
                <CheckIcon className="size-3" />
                Default
              </span>
            )}
          </div>
          <p className="text-sm text-[#6e7f75] leading-relaxed">
            {addr.address}, {addr.city}
            <br />
            {addr.state}, {addr.zip}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onEditHandler(addr)}
          aria-label="Edit address"
          className="p-2 text-[#6e7f75] hover:text-[#108942] hover:bg-[#ebf7ee] rounded-xl transition-colors"
        >
          <PencilIcon className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => handleDelete(addr.id)}
          aria-label="Delete address"
          className="p-2 text-[#6e7f75] hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>
    </div>
  );
};

export default AddressCard;

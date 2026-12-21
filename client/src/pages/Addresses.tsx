import { type FormEvent, useEffect, useState } from "react";
import type { Address } from "../types";
import { MapPinIcon, PlusIcon } from "lucide-react";
import Loading from "../components/Loading";
import AddressCard from "../components/Addresses/AddressCard";
import AddressForm from "../components/Addresses/AddressForm";
import { useAuth } from "../context/AuthContext";
import api from "../config/api";
import toast from "react-hot-toast";

const Addresses = () => {

  const {updateUser} = useAuth()
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    label: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    isDefault: false,
  });

  const resetForm = () => {
    setForm({
      label: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      isDefault: false,
    });
    setShowForm(false);
    setEditingId(null);
  };

  const getLocation = (retries = 3): Promise<{lat: Number; lng: number}> => {
    return new Promise((resolve, reject) => {
      if(!navigator.geolocation){
        reject(new Error("Geolocation not supported"));
        return;
      }

      const attempt = () => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            })
          },
          (error: any) => {
            if(retries > 0){
              retries--;
              setTimeout(attempt, 1000);
            }else{
              reject(new Error(error.message || "Failed to get location after retries"))
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000,
          }
        )
      };
      attempt();
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try{
      const coords = await getLocation();
      const payload = {...form, ...coords};

      if(editingId){
        const {data} = await api.put(`/address/${editingId}`, payload);
        setAddresses(data.addresses);
        updateUser({addresses: data.addresses});
        toast.success("Address updated!");
      }else{
        const {data} = await api.post("/addresses", payload);
        setAddresses(data.addresses);
        updateUser({addresses: data.addresses});
        toast.success("Address added!");
      }

      resetForm();
    }catch(error: any){
      toast.error(error.response?.data?.message || error.message || "Failed");
    }
  };

  const onEditHandler = (add: Address) => {
    setForm({
      label: add.label,
      address: add.address,
      city: add.city,
      state: add.state,
      zip: add.zip,
      isDefault: add.isDefault,
    });
    setEditingId(add.id);
    setShowForm(true);
  };

  useEffect(() => {
    api.get("/addresses").then(({data}) => {
      setAddresses(data.addresses);
    }).catch((error: any) => {
      toast.error(error.response?.data?.message || error?.message);
    }).finally(() => {
      setLoading(false);
    })
  }, []);

  return (
    <div className="min-h-screen bg-[#fbf9f5] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-[#e8e3d8]">
          <div>
            <h1 className="section-title">My Addresses</h1>
            <p className="section-subtitle">
              Manage your saved delivery locations
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="btn-primary !py-2.5 !px-5 text-sm w-fit"
          >
            <PlusIcon className="size-4" />
            <span>Add Address</span>
          </button>
        </div>

        {/* Add/Edit Modal */}
        {showForm && (
          <AddressForm
            resetForm={resetForm}
            handleSubmit={handleSubmit}
            form={form}
            setForm={setForm}
            editingId={editingId}
          />
        )}

        {/* Content */}
        {loading ? (
          <Loading />
        ) : addresses.length === 0 ? (
          <div className="grocery-card max-w-md mx-auto text-center py-14 my-8">
            <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
              <MapPinIcon className="size-8" />
            </div>
            <h2 className="text-lg font-bold text-[#0e1e15] mb-1.5">
              No address saved
            </h2>
            <p className="text-sm text-[#6e7f75]">
              Add an address for faster checkout
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                addr={addr}
                onEditHandler={onEditHandler}
                setAddresses={setAddresses}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Addresses;

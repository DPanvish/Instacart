import { useState, useEffect } from "react";
import { TruckIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { DeliveryPartner, Order } from "../../types";
import Loading from "../../components/Loading";
import api from "../../config/api";

export default function AdminOrders() {
  const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

  const [orders, setOrders] = useState<Order[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState("");

  const fetchOrders = async() => {
    try{
      const {data} = await api.get("/orders/all");
      setOrders(data.orders);
    }catch(error: any){
      toast.error(error.response?.data?.message || "Failed to load orders");
    }finally{
      setLoading(false);
    }
  }

  const fetchPartners = async() => {
    try{
      const {data} = await api.get("/admin/delivery-partners");
      setPartners(data.partners.filter((p: DeliveryPartner) => p.isActive));
    }catch{}
  }

  useEffect(() => {
    fetchOrders();
    fetchPartners();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try{
      await api.put(`/orders/${id}/status`, {status: newStatus});
      toast.success("Order status updated");
      fetchOrders();
    }catch(error: any){
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleAssign = async () => {
    if (!assignModal || !selectedPartner){
      return;
    }

    try{
      await api.put(`/admin/orders/${assignModal}/assign`, {partnerId: selectedPartner});
      toast.success("Delivery partner assigned!");
      setAssignModal(null);
      setSelectedPartner("");
      fetchOrders();
    }catch(error: any){
      toast.error(error?.response?.data?.message || "Failed");
    }
  };

  const statusOptions = [
    "Placed",
    "Confirmed",
    "Assigned",
    "Packed",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];
  const statusColors: Record<string, string> = {
    Placed: "bg-blue-100 text-blue-800",
    Confirmed: "bg-amber-100 text-amber-800",
    Assigned: "bg-indigo-100 text-indigo-800",
    Packed: "bg-cyan-100 text-cyan-800",
    "Out for Delivery": "bg-purple-100 text-purple-800",
    Delivered: "bg-green-100 text-green-800",
    Cancelled: "bg-red-100 text-red-800",
  };

  if (loading) return <Loading />;

  return (
    <>
      <div className="admin-table-card">
        <div className="admin-table-header">
          <h2 className="text-xl font-extrabold text-[#0e1e15] tracking-tight">
            Orders
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#e8e3d8]">
                <th className="admin-table-th">Order Details</th>
                <th className="admin-table-th">Customer</th>
                <th className="admin-table-th">Total</th>
                <th className="admin-table-th">Delivery Partner</th>
                <th className="admin-table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ece3]">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-[#6e7f75]"
                  >
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#fbf9f5] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-mono font-bold text-[#0f3822]">
                        #{order.id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-xs text-[#6e7f75]">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0e1e15]">
                        {typeof order.user === "object" && order.user !== null
                          ? order.user.name
                          : "Unknown User"}
                      </p>
                      <p className="text-xs text-[#6e7f75]">
                        {typeof order.user === "object" && order.user !== null
                          ? order.user.email
                          : "No email"}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-bold text-[#0f3822]">
                      {currency}{order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {order.deliveryPartner ? (
                        <div className="flex items-center gap-2.5">
                          <div className="size-7 rounded-full bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center shrink-0">
                            <span className="text-white text-[11px] font-bold">
                              {order.deliveryPartner.name?.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#0e1e15]">
                              {order.deliveryPartner.name}
                            </p>
                            <p className="text-[11px] text-[#6e7f75]">
                              {order.deliveryPartner.phone}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAssignModal(order.id);
                            setSelectedPartner("");
                          }}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#ebf7ee] text-[#0f3822] border border-[#bbf0cd] rounded-xl hover:bg-[#dbf1e1] transition-colors flex items-center gap-1.5"
                        >
                          <TruckIcon className="size-3.5 text-[#108942]" />
                          <span>Assign</span>
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border-r-8 border-transparent outline-none cursor-pointer leading-tight ${
                          statusColors[order.status] ||
                          "bg-zinc-100 text-zinc-800"
                        }`}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      {assignModal && (
        <>
          <div
            className="cart-backdrop"
            onClick={() => setAssignModal(null)}
          />
          <div className="fixed inset-0 z-50 flex-center p-4 pointer-events-none">
            <div className="admin-modal-card max-w-sm animate-fade-in pointer-events-auto">
              <h3 className="text-lg font-extrabold text-[#0e1e15] mb-4">
                Assign Delivery Partner
              </h3>
              {partners.length === 0 ? (
                <p className="text-sm text-[#6e7f75] mb-5">
                  No active delivery partners. Please onboard a partner first.
                </p>
              ) : (
                <div className="space-y-2.5 mb-5 max-h-60 overflow-y-auto">
                  {partners.map((p) => {
                    const isSelected = selectedPartner === p.id;
                    return (
                      <label
                        key={p.id}
                        className={`checkout-select-card !p-3 flex items-center gap-3 ${
                          isSelected ? "selected" : "unselected"
                        }`}
                      >
                        <input
                          type="radio"
                          name="partner"
                          value={p.id}
                          checked={isSelected}
                          onChange={() => setSelectedPartner(p.id)}
                          className="accent-[#108942] cursor-pointer"
                        />
                        <div className="size-8 rounded-full bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center shrink-0">
                          <span className="text-white text-xs font-bold">
                            {p.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#0e1e15]">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#6e7f75] capitalize">
                            {p.vehicleType} • {p.phone}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="btn-outline flex-1 !py-2.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAssign}
                  disabled={!selectedPartner}
                  className="btn-primary flex-1 !py-2.5 text-sm"
                >
                  Assign
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

import { useState } from "react";
import { PackageIcon, NavigationIcon } from "lucide-react";
import OtpModal from "../../components/Delivery/OtpModal";
import CancelModal from "../../components/Delivery/CancelModal";
import DeliveryOrderCard from "../../components/Delivery/DeliveryOrderCard";
import Loading from "../../components/Loading";
import type { Order } from "../../types";
import { dummyDashboardOrdersData } from "../../assets/assets";

export default function DeliveryDashboard() {
  const [orders] = useState<Order[]>(
    () => dummyDashboardOrdersData as unknown as Order[]
  );
  const [loading] = useState(false);
  const [tab, setTab] = useState<"active" | "completed">("active");
  const [tracking, setTracking] = useState(false);

  // OTP modal
  const [otpModal, setOtpModal] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Cancel modal
  const [cancelModal, setCancelModal] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const handleUpdateStatus = async (orderId: string, status: string) => {
    console.log(orderId, status);
  };

  const handleComplete = async () => {
    if (!otpModal || !otp) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setOtpModal(null);
      setOtp("");
    }, 1000);
  };

  const handleCancel = async () => {
    if (!cancelModal) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setCancelModal(null);
      setCancelReason("");
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Tabs + Tracking toggle */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {(["active", "completed"] as const).map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTab(t)}
            className={`delivery-tab-btn ${
              tab === t ? "active" : "inactive"
            }`}
          >
            {t === "active" ? "Active" : "Completed"}
          </button>
        ))}

        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setTracking((prev) => !prev)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all flex items-center gap-2 border ${
              tracking
                ? "bg-[#108942] text-white border-[#108942] shadow-xs"
                : "bg-white text-[#3c4c42] border-[#e8e3d8] hover:border-[#108942] hover:bg-[#ebf7ee]"
            }`}
          >
            <NavigationIcon
              className={`size-3.5 ${tracking ? "animate-pulse" : ""}`}
            />
            <span>{tracking ? "Sharing Location" : "Share Location"}</span>
          </button>
        </div>
      </div>

      {/* Orders */}
      {loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <div className="grocery-card text-center py-16">
          <div className="size-16 rounded-2xl bg-gradient-to-tr from-[#ebf7ee] to-[#d8f3e0] border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-4 shadow-xs">
            <PackageIcon className="size-8" />
          </div>
          <p className="text-lg font-bold text-[#0e1e15] mb-1">
            No {tab} deliveries
          </p>
          <p className="text-sm text-[#6e7f75]">
            {tab === "active"
              ? "You'll see new assignments here"
              : "Completed deliveries will appear here"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <DeliveryOrderCard
              key={order._id}
              order={order}
              tab={tab}
              handleUpdateStatus={handleUpdateStatus}
              setOtpModal={setOtpModal}
              setCancelModal={setCancelModal}
            />
          ))}
        </div>
      )}

      {/* OTP Modal */}
      {otpModal && (
        <OtpModal
          setOtpModal={setOtpModal}
          otp={otp}
          setOtp={setOtp}
          handleComplete={handleComplete}
          submitting={submitting}
        />
      )}

      {/* Cancel Modal */}
      {cancelModal && (
        <CancelModal
          setCancelModal={setCancelModal}
          cancelReason={cancelReason}
          setCancelReason={setCancelReason}
          handleCancel={handleCancel}
          submitting={submitting}
        />
      )}
    </div>
  );
}

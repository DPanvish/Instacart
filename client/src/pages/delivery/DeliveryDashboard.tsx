import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PackageIcon, NavigationIcon } from "lucide-react";
import OtpModal from "../../components/Delivery/OtpModal";
import CancelModal from "../../components/Delivery/CancelModal";
import DeliveryOrderCard from "../../components/Delivery/DeliveryOrderCard";
import Loading from "../../components/Loading";
import type { Order } from "../../types";
import axios from "axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000/api";

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("delivery_token")}` },
});

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export default function DeliveryDashboard() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"active" | "completed">("active");
  const [tracking, setTracking] = useState(false);

  // OTP modal
  const [otpModal, setOtpModal] = useState<string | null>(null);
  const [otp, setOtp] = useState("");

  // Cancel modal
  const [cancelModal, setCancelModal] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const watchIdRef = useRef<number | null>(null);

  const {
    data: orders = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery({
    queryKey: ["delivery-orders", tab],
    queryFn: async () => {
      const { data } = await axios.get<{ orders: Order[] }>(
        `${API_URL}/delivery/my-deliveries?status=${tab}`,
        getAuthHeaders()
      );
      return data.orders;
    },
  });

  useEffect(() => {
    if (isError) {
      toast.error(getErrorMessage(error, "Failed to load deliveries"));
    }
  }, [isError, error]);

  useEffect(() => {
    const activeOrders = orders.filter((o) =>
      ["Assigned", "Packed", "Out for Delivery"].includes(o.status)
    );

    if (activeOrders.length === 0 || !tracking) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    const sendLocation = (pos: GeolocationPosition) => {
      const { latitude: lat, longitude: lng } = pos.coords;

      activeOrders.forEach((order) => {
        axios
          .put(
            `${API_URL}/delivery/my-deliveries/${order.id}/location`,
            { lat, lng },
            getAuthHeaders()
          )
          .catch(() => {});
      });
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      sendLocation,
      () => {},
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
      }
    );

    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(sendLocation, () => {}, {
        enableHighAccuracy: true,
      });
    }, 10000);

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }

      clearInterval(interval);
    };
  }, [orders, tracking]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: string;
    }) => {
      await axios.put(
        `${API_URL}/delivery/my-deliveries/${orderId}/status`,
        { status },
        getAuthHeaders()
      );
      return status;
    },
    onSuccess: (status) => {
      toast.success(`Status updated to ${status}`);
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed"));
    },
  });

  const completeDeliveryMutation = useMutation({
    mutationFn: async ({
      orderId,
      otpCode,
    }: {
      orderId: string;
      otpCode: string;
    }) => {
      await axios.put(
        `${API_URL}/delivery/my-deliveries/${orderId}/complete`,
        { otp: otpCode },
        getAuthHeaders()
      );
    },
    onSuccess: () => {
      toast.success("Delivery completed!");
      setOtpModal(null);
      setOtp("");
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to complete delivery"));
    },
  });

  const cancelDeliveryMutation = useMutation({
    mutationFn: async ({
      orderId,
      reason,
    }: {
      orderId: string;
      reason: string;
    }) => {
      await axios.put(
        `${API_URL}/delivery/my-deliveries/${orderId}/cancel`,
        { reason },
        getAuthHeaders()
      );
    },
    onSuccess: () => {
      toast.success("Delivery cancelled");
      setCancelModal(null);
      setCancelReason("");
      queryClient.invalidateQueries({ queryKey: ["delivery-orders"] });
    },
    onError: (err: unknown) => {
      toast.error(getErrorMessage(err, "Failed to cancel delivery"));
    },
  });

  const submitting =
    completeDeliveryMutation.isPending || cancelDeliveryMutation.isPending;

  const handleUpdateStatus = (orderId: string, status: string) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const handleComplete = () => {
    if (!otpModal || !otp) {
      return;
    }

    completeDeliveryMutation.mutate({ orderId: otpModal, otpCode: otp });
  };

  const handleCancel = () => {
    if (!cancelModal) {
      return;
    }

    cancelDeliveryMutation.mutate({
      orderId: cancelModal,
      reason: cancelReason,
    });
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
              key={order.id}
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

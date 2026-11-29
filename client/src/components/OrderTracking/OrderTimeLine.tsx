import { ClockIcon, CheckIcon, TruckIcon, PackageIcon, type LucideIcon } from "lucide-react";
import type { Order } from "../../types";

export default function OrderTimeLine({ order }: { order: Order }) {
  const allStatuses = [
    "Placed",
    "Confirmed",
    "Assigned",
    "Packed",
    "Out for Delivery",
    "Delivered",
  ];
  const currentIdx = allStatuses.indexOf(order.status);

  const statusIcons: Record<string, LucideIcon> = {
    Placed: ClockIcon,
    Confirmed: CheckIcon,
    Assigned: TruckIcon,
    Packed: PackageIcon,
    "Out for Delivery": TruckIcon,
    Delivered: CheckIcon,
  };

  return (
    <div className="tracking-card">
      <h2 className="text-lg font-extrabold text-[#0e1e15] tracking-tight mb-6">
        Delivery Progress
      </h2>
      <div className="space-y-0">
        {allStatuses.map((status, i) => {
          const Icon = statusIcons[status] || PackageIcon;
          const isCompleted = i <= currentIdx;
          const isCurrent = i === currentIdx;

          const historyEntry = order.statusHistory.find(
            (h) => h.status === status
          );

          return (
            <div key={status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`size-9 rounded-full flex-center shrink-0 transition-all ${
                    isCurrent
                      ? "bg-[#0f3822] text-white ring-4 ring-[#108942]/20 shadow-xs"
                      : isCompleted
                      ? "bg-[#108942] text-white shadow-xs"
                      : "bg-[#fbf9f5] border border-[#e8e3d8] text-[#9aaba1]"
                  }`}
                >
                  <Icon className="size-4" />
                </div>
                {i < allStatuses.length - 1 && (
                  <div
                    className={`w-0.5 h-11 rounded-full transition-colors ${
                      i < currentIdx ? "bg-[#108942]" : "bg-[#e8e3d8]"
                    }`}
                  />
                )}
              </div>

              <div className="pb-6 pt-1">
                <p
                  className={`text-sm font-bold ${
                    isCompleted ? "text-[#0e1e15]" : "text-[#9aaba1]"
                  }`}
                >
                  {status}
                </p>
                {historyEntry && (
                  <p className="text-xs text-[#6e7f75] mt-0.5">
                    {new Date(historyEntry.timestamp).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

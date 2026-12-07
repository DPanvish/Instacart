import { AlertTriangleIcon } from "lucide-react";

interface CancelModalProps {
  setCancelModal: (cancelModal: string | null) => void;
  cancelReason: string;
  setCancelReason: (cancelReason: string) => void;
  handleCancel: () => void;
  submitting: boolean;
}

export default function CancelModal({
  setCancelModal,
  cancelReason,
  setCancelReason,
  handleCancel,
  submitting,
}: CancelModalProps) {
  return (
    <>
      <div className="cart-backdrop" onClick={() => setCancelModal(null)} />
      <div className="fixed inset-0 z-50 flex-center p-4 pointer-events-none">
        <div className="admin-modal-card max-w-sm animate-fade-in pointer-events-auto">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="size-9 rounded-xl bg-red-50 border border-red-200 text-red-600 flex-center shrink-0">
              <AlertTriangleIcon className="size-4" />
            </div>
            <h3 className="text-lg font-extrabold text-red-600">
              Cancel Delivery
            </h3>
          </div>

          <p className="text-sm text-[#6e7f75] mb-4">
            Please provide a reason for cancellation.
          </p>

          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            rows={3}
            placeholder="Reason..."
            className="w-full px-4 py-3 text-sm text-[#0e1e15] bg-[#fbf9f5] rounded-xl border border-[#e8e3d8] focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-400/15 outline-none resize-none mb-5 transition-all"
          />

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCancelModal(null);
                setCancelReason("");
              }}
              className="btn-outline flex-1 !py-2.5 text-sm"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={submitting}
              className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 shadow-xs"
            >
              {submitting ? "Cancelling..." : "Confirm Cancel"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

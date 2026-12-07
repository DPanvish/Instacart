import { KeyRoundIcon } from "lucide-react";

interface OtpModalProps {
  setOtpModal: (otpModal: string | null) => void;
  otp: string;
  setOtp: (otp: string) => void;
  handleComplete: () => void;
  submitting: boolean;
}

export default function OtpModal({
  setOtpModal,
  otp,
  setOtp,
  handleComplete,
  submitting,
}: OtpModalProps) {
  return (
    <>
      <div className="cart-backdrop" onClick={() => setOtpModal(null)} />
      <div className="fixed inset-0 z-50 flex-center p-4 pointer-events-none">
        <div className="admin-modal-card max-w-sm animate-fade-in pointer-events-auto">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="size-9 rounded-xl bg-[#ebf7ee] border border-[#bbf0cd] text-[#108942] flex-center shrink-0">
              <KeyRoundIcon className="size-4" />
            </div>
            <h3 className="text-lg font-extrabold text-[#0e1e15]">
              Enter Delivery OTP
            </h3>
          </div>

          <p className="text-sm text-[#6e7f75] mb-5">
            Ask the customer for the 6-digit OTP shown on their tracking page.
          </p>

          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="grocery-input text-center text-2xl font-mono tracking-[0.5em] mb-5"
          />

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setOtpModal(null);
                setOtp("");
              }}
              className="btn-outline flex-1 !py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleComplete}
              disabled={otp.length !== 6 || submitting}
              className="btn-primary flex-1 !py-2.5 text-sm"
            >
              {submitting ? "Verifying..." : "Confirm Delivery"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

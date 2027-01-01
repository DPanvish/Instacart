import { Outlet, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { LogOutIcon, TruckIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { DeliveryPartner } from "../../types";

export default function DeliveryLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [partner, setPartner] = useState<DeliveryPartner | null>(() => {
    const saved = localStorage.getItem("delivery_partner");
    const token = localStorage.getItem("delivery_token");
    if (!saved || !token) return null;
    try {
      return JSON.parse(saved) as DeliveryPartner;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!partner) {
      navigate("/delivery/login");
    }
  }, [partner, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("delivery_partner");
    localStorage.removeItem("delivery_token");
    queryClient.removeQueries({ queryKey: ["delivery-orders"] });
    setPartner(null);
    navigate("/delivery/login");
  };

  if (!partner) return null;

  return (
    <div className="min-h-screen bg-[#fbf9f5]">
      {/* Top Bar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#e8e3d8] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-gradient-to-tr from-[#0f3822] to-[#16a34a] flex-center text-white shadow-xs">
              <TruckIcon className="size-5" />
            </div>
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0f3822]">
              Instacart <span className="text-[#f97316]">Delivery</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#fbf9f5] border border-[#e8e3d8]">
              <div className="size-6 rounded-full bg-[#0f3822] text-white text-xs font-bold flex-center">
                {partner.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-[#0e1e15]">
                {partner.name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="p-2 text-[#6e7f75] hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOutIcon className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col lg:flex-row gap-6">
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

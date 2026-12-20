import { Navigate, NavLink, Outlet } from "react-router-dom";
import {
  PlusIcon,
  PackageSearchIcon,
  ShoppingBagIcon,
  LogOutIcon,
  BarChart3Icon,
  ShieldIcon,
  Truck,
} from "lucide-react";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout() {
  const {user} = useAuth();

  const AdminLinkData = [
    { to: "/admin", label: "Dashboard", icon: BarChart3Icon },
    { to: "/admin/products/new", label: "Add Product", icon: PlusIcon },
    { to: "/admin/products", label: "Products", icon: PackageSearchIcon },
    { to: "/admin/orders", label: "Orders", icon: ShoppingBagIcon },
    {
      to: "/admin/delivery-partners",
      label: "Delivery Partners",
      icon: Truck,
    },
    { to: "/", label: "Exit", icon: LogOutIcon },
  ];

  if(!user?.isAdmin){
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#fbf9f5]">
      <div className="max-lg:hidden">
        <Navbar />
      </div>

      <div className="flex flex-col lg:h-[calc(100vh-4rem)] lg:flex-row gap-6 lg:gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
        {/* Admin Sidebar */}
        <aside className="admin-sidebar">
          <div className="pb-4 mb-4 border-b border-[#f0ece3]">
            <h2 className="text-base font-extrabold text-[#0f3822] flex items-center gap-2.5 px-2">
              <div className="size-8 rounded-lg bg-[#fff4ed] border border-[#fed7aa] text-[#ea580c] flex-center shrink-0">
                <ShieldIcon className="size-4" />
              </div>
              <span>Admin Panel</span>
            </h2>
          </div>

          <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
            {AdminLinkData.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={true}
                className={({ isActive }) =>
                  `admin-nav-link whitespace-nowrap ${
                    isActive ? "active" : "inactive"
                  }`
                }
              >
                <link.icon className="size-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 lg:overflow-y-auto no-scrollbar pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

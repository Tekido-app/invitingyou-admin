import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Templates", href: "/templates", icon: FileText },
  { name: "Categories", href: "/categories", icon: FolderTree },
  { name: "Users", href: "/users", icon: Users },
  { name: "Premium", href: "/premium", icon: CreditCard },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const AdminSidebar = () => {
  const location = useLocation();
  const { logout, user } = useAdminAuth();

  return (
    <div
      className="w-64 text-white h-screen flex flex-col fixed left-0 top-0 z-50"
      style={{ backgroundColor: "#1e293b" }}
    >
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <img src="/favicon.png" alt="Logo" className="w-8 h-8" />
          <div>
            <h1 className="text-xl font-serif font-bold tracking-tight text-white">
              InvitingYou
            </h1>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.href ||
            location.pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "text-white shadow-lg"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
              style={isActive ? { backgroundColor: "#FF5B04" } : {}}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-700">
        <div className="px-4 py-3 bg-gray-700 rounded-lg mb-3">
          <p className="text-sm font-medium text-white">{user?.name}</p>
          <p className="text-xs text-gray-400">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

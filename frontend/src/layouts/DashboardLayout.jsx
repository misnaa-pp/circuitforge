
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  ClipboardList,
  History,
  Users,
  Menu,
  X,
  LogOut,
  Factory,
  ChevronRight,
} from "lucide-react";

function DashboardLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userRole = localStorage.getItem("userRole") || "Employee";

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Raw Materials", path: "/materials", icon: Package },
    { name: "Stock Management", path: "/stock", icon: ClipboardList },
    { name: "Stock History", path: "/stock-history", icon: History },

    ...(userRole === "Admin"
      ? [
        {
          name: "Products",
          path: "/products",
          icon: Package,
        },
        {
          name: "BOM Management",
          path: "/boms",
          icon: ClipboardList,
        },
        {
          name: "User Management",
          path: "/users",
          icon: Users,
        },
        {
          name: "Production Orders",
          path: "/production-orders",
          icon: Factory,
        },
      ]
      : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userRole");

    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64
        bg-slate-900 text-white flex flex-col
        transform transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >

        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center">
              <Factory size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide">
                CircuitForge
              </h1>
              <p className="text-xs text-slate-400">
                Manufacturing ERP
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-4">
            Main Menu
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-3 rounded-lg
                  transition-all duration-200
                  ${isActive
                    ? "bg-teal-600 text-white shadow-lg shadow-teal-900/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon size={19} />
                      <span className="text-sm font-medium">
                        {item.name}
                      </span>
                    </div>

                    {isActive && <ChevronRight size={17} />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-3 py-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center font-semibold">
              {userRole === "Admin" ? "A" : "E"}
            </div>

            <div>
              <p className="text-sm font-medium text-white">
                {userRole}
              </p>
              <p className="text-xs text-slate-400">
                CircuitForge Account
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg
            text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition"
          >
            <LogOut size={19} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">

        <header className="h-20 bg-white border-b border-slate-200 px-5 lg:px-8 flex items-center justify-between sticky top-0 z-30">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-600 hover:text-slate-900"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Manufacturing Dashboard
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                Build Smarter. Manufacture Better.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800">
                {userRole}
              </p>
              <p className="text-xs text-slate-500">
                {userRole === "Admin" ? "Administrator" : "Employee"}
              </p>
            </div>

            <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
              {userRole === "Admin" ? "A" : "E"}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;

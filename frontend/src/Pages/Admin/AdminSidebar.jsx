import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, MessageSquare } from "lucide-react";

const AdminSidebar = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("urbancare_user");

    window.dispatchEvent(new Event("urban-auth-change"));

    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-[#193c32] text-white">

      {/* Logo */}
      <div className="border-b border-white/10 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-wide">
          Urban<span className="text-[#c6a86b]">Care</span>
        </h1>

        <p className="mt-1 text-[10px] uppercase tracking-[3px] text-white/50">
          Admin Panel
        </p>
      </div>

      {/* Navigation */}
      <div className="px-4 pt-6">

        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-white/40">
          Main Menu
        </p>

        <nav className="space-y-2" onClick={onNavigate}>

          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span>▦</span>
            Dashboard
          </NavLink>

          <NavLink
            to="/admin/admin-bookings"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span>▦</span>
            Bookings
          </NavLink>

          <NavLink
            to="/admin/admin-service"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span>▦</span>
            Services
          </NavLink>

          <NavLink
            to="/admin/admin-customer"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span>♙</span>
            Customers
          </NavLink>

          <NavLink
            to="/admin/admin-setting"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <span>⚙</span>
            Settings
          </NavLink>
                  <NavLink
  to="/admin/admin-messages"
  className={({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition  ${
      isActive
        ? "bg-[#c6a86b] text-[#193c32]"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
    }`
  }
>
 
  <MessageSquare size={19} />
  Messages
</NavLink>
        </nav>
      </div>

      {/* Admin Profile */}
      <div className="mt-auto p-4">

        <div className="rounded-xl border border-white/10 bg-white/5 p-3">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c6a86b] font-bold text-[#193c32]">
              A
            </div>

            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-white/50">Administrator</p>
            </div>

          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl border border-red-400/20 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </div>

    </aside>
  );
};

export default AdminSidebar;
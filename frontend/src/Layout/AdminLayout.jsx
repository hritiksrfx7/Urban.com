import React, { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import AdminSidebar from '../Pages/Admin/AdminSidebar'
import NotificationBell from '../Components/NotificationBell'

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("urbancare_user"));
  if(!user){
    return <Navigate to="/login" replace />
  }
  if(user.role !== "ADMIN"){
    return <Navigate to='/home' replace />
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-[#f5f4ef]">

      {/* Dark overlay (phone only) */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar: drawer on phone, normal on desktop */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <AdminSidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      <main className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-5">

        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
          >
            ☰
          </button>

          <div className="ml-auto">
            <NotificationBell />
          </div>
        </div>

        <Outlet />
      </main>

    </div>
  )
}

export default AdminLayout;
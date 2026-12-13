import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import AdminSidebar from '../Pages/Admin/AdminSidebar'
import NotificationBell from '../Components/NotificationBell'

const AdminLayout = () => {
  const user = JSON.parse(localStorage.getItem("urbancare_user"));
  if(!user){
    return <Navigate to="/login" replace />
  }
  if(user.role !== "ADMIN"){
    return <Navigate to='/home' replace />
  }
  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f4ef]">

      <AdminSidebar />

      <main className="flex-1 min-w-0 overflow-y-auto p-5">

        {/* Top bar with notification bell */}
        <div className="mb-4 flex items-center justify-end">
          <NotificationBell />
        </div>

        <Outlet />
      </main>

    </div>
  )
}

export default AdminLayout
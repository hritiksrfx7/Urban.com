import React from 'react'
import Navbar from '../Components/Navbar'
import { Outlet } from 'react-router-dom'
import Footer from '../Components/Footer'
import BottomNav from '../Components/BottomNav'

const Layout = () => {
  return (
    <>
     <div className="min-h-screen flex flex-col bg-[#FAF9F6]">

        <Navbar/>

        {/* phone par neeche BottomNav ke liye jagah (pb-16) */}
        <main className='flex-1 pt-25 pb-16 sm:pb-0'>
            <Outlet/>
        </main>

        {/* Footer phone par nahi dikhega */}
        <div className="hidden sm:block">
          <Footer/>
        </div>

        {/* Phone bottom icon bar */}
        <BottomNav/>
     </div>
    </>
  )
}

export default Layout
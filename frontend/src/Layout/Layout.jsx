import React, { useEffect, useRef } from 'react'
import Navbar from '../Components/Navbar'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Footer from '../Components/Footer'
import BottomNav from '../Components/BottomNav'

// Bottom bar ke tabs ka order (swipe isi order mein chalta hai)
const TABS = [
  { path: "/home", needsLogin: false },
  { path: "/service", needsLogin: false },
  { path: "/mybooking", needsLogin: true },
  { path: "/chat", needsLogin: true },
  { path: "/profile", needsLogin: true },
];

const tabIndex = (pathname) =>
  pathname === "/" ? 0 : TABS.findIndex((t) => pathname === t.path);

const Layout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const mainRef = useRef(null);
  const touch = useRef(null);
  const prevIndex = useRef(tabIndex(pathname));

  // Tab badalne par slide animation (sirf phone par)
  useEffect(() => {
    const idx = tabIndex(pathname);
    const prev = prevIndex.current;
    prevIndex.current = idx;

    if (idx === -1 || prev === -1 || idx === prev) return;
    if (window.innerWidth >= 640) return;

    const dir = idx > prev ? 1 : -1;

    mainRef.current?.animate(
      [
        { transform: `translateX(${dir * 60}px)`, opacity: 0 },
        { transform: "translateX(0)", opacity: 1 },
      ],
      { duration: 250, easing: "ease-out" }
    );
  }, [pathname]);

  const onTouchStart = (e) => {
    if (window.innerWidth >= 640 || e.touches.length !== 1) {
      touch.current = null;
      return;
    }

    // Input, table, scroll hone wali strip par swipe nahi chalega
    if (
      e.target.closest(
        "input, textarea, select, table, .overflow-x-auto, .overflow-x-scroll, [data-no-swipe]"
      )
    ) {
      touch.current = null;
      return;
    }

    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    // Lamba aur seedha horizontal swipe hi maana jaye (upar-neeche scroll nahi)
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    const idx = tabIndex(pathname);
    if (idx === -1) return;

    // Left swipe -> agla tab (right wala), Right swipe -> pichla tab (left wala)
    const next = idx + (dx < 0 ? 1 : -1);
    if (next < 0 || next >= TABS.length) return;

    const tab = TABS[next];
    const loggedIn = localStorage.getItem("urbancare_user");

    navigate(tab.needsLogin && !loggedIn ? "/login" : tab.path);
  };

  return (
    <>
     <div
       className="min-h-screen flex flex-col overflow-x-clip bg-[#FAF9F6]"
       onTouchStart={onTouchStart}
       onTouchEnd={onTouchEnd}
     >

        <Navbar/>

        {/* phone par neeche BottomNav ke liye jagah (pb-16) */}
        <main ref={mainRef} className='flex-1 pt-25 pb-16 sm:pb-0'>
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
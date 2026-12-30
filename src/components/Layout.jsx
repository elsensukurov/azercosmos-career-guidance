import { Outlet, useLocation } from "react-router-dom";
import { startSync } from "../worksheets/sync";
import { useAuth } from "../auth/AuthContext";
import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AccountBar from "./AccountBar";
import CareerChat from "./CareerChat";
import { RouteLoadBoundary, RouteLoading } from "./RouteLoadState";

function RouteContent() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return <Outlet />;
}

export default function Layout() {
  const {user}=useAuth();
  const header = useRef(null);
  useLayoutEffect(() => {
    const bar = header.current;
    const row = bar.querySelector("header > div");
    const measure = () => {
      // Exclude the expanded mobile menu from the persistent header height.
      const height = row.getBoundingClientRect().bottom - bar.getBoundingClientRect().top + 1;
      bar.parentElement.style.setProperty("--header-height", height + "px");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);
  useEffect(()=>user.dev ? undefined : startSync(user.id),[user.id,user.dev]);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <div ref={header} className="sticky top-0 z-30">
        <AccountBar />
        <Navbar />
      </div>
      <main className="flex-1">
        <RouteLoadBoundary key={pathname}>
          <Suspense fallback={<RouteLoading />}>
            <RouteContent />
          </Suspense>
        </RouteLoadBoundary>
      </main>
      <Footer />
      <CareerChat key={user.companion?.id || "default"} />
    </div>
  );
}

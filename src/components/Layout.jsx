import { Outlet, useLocation } from "react-router-dom";
import { startSync } from "../worksheets/sync";
import { useAuth } from "../auth/AuthContext";
import { Suspense, useEffect, useLayoutEffect } from "react";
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
  useEffect(()=>user.dev ? undefined : startSync(user.id),[user.id,user.dev]);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <AccountBar />
      <Navbar />
      <main className="flex-1">
        <RouteLoadBoundary key={pathname}>
          <Suspense fallback={<RouteLoading />}>
            <RouteContent />
          </Suspense>
        </RouteLoadBoundary>
      </main>
      <Footer />
      <CareerChat />
    </div>
  );
}

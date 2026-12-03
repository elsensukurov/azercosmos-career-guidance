import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useLayoutEffect } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import AccountBar from "./AccountBar";
import CareerChat from "./CareerChat";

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
  return (
    <div className="flex min-h-screen flex-col">
      <AccountBar />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-slate" role="status">Loading page…</div>}>
          <RouteContent />
        </Suspense>
      </main>
      <Footer />
      <CareerChat />
    </div>
  );
}

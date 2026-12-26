import { Component, useEffect, useState } from "react";

function ReloadPage() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="mt-4 rounded-full border border-line bg-paper px-4 py-2 font-semibold text-ink"
    >
      Reload page
    </button>
  );
}

export function RouteLoading() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 10_000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid min-h-[50vh] place-items-center p-4 text-center text-sm text-slate">
      <div>
        <p role="status">{slow ? "This page is taking longer than usual to load." : "Loading page…"}</p>
        {slow && <ReloadPage />}
      </div>
    </div>
  );
}

export class RouteLoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-[50vh] place-items-center p-4 text-center text-sm text-slate">
        <div>
          <p role="alert">This page could not be loaded.</p>
          <ReloadPage />
        </div>
      </div>
    );
  }
}

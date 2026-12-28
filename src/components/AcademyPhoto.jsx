import { useRef, useState } from "react";
import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";

export default function AcademyPhoto({ src, alt }) {
  const dialog = useRef(null);
  const viewport = useRef(null);
  const [zoomed, setZoomed] = useState(true);

  function focusLogo() {
    const pane = viewport.current;
    // The wall sign is centred at 46% of the width in both original photos.
    pane.scrollLeft = pane.scrollWidth * 0.46 - pane.clientWidth / 2;
    pane.scrollTop = Math.max(0, pane.scrollHeight * 0.19 - pane.clientHeight * 0.3);
  }

  function open() {
    dialog.current.showModal();
    focusLogo();
  }

  return (
    <>
      <button type="button" onClick={open} aria-label={`Enlarge photo: ${alt}`}
        className="relative block h-full w-full cursor-zoom-in focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white">
        <img src={src} alt={alt} fetchPriority="high" className="h-full w-full object-contain" />
        <span className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full bg-slate-950/85 px-4 py-2.5 text-sm font-semibold text-white">
          <Maximize2 size={16} aria-hidden="true" /> Enlarge
        </span>
      </button>
      <dialog ref={dialog} aria-label={alt} onClose={() => setZoomed(true)}
        className="academy-viewer m-auto overflow-hidden bg-slate-950 text-white">
        <div className="flex items-center justify-between gap-2 px-3 py-2 text-sm font-semibold">
          <button type="button" onClick={() => {
            setZoomed(!zoomed);
            if (!zoomed) requestAnimationFrame(focusLogo);
          }} className="flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4">
            {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            {zoomed ? "Fit photo" : "Zoom in"}
          </button>
          <button type="button" onClick={() => dialog.current.close()} className="flex min-h-11 items-center gap-2 px-3">
            Close <X size={20} />
          </button>
        </div>
        <div ref={viewport} tabIndex={0} className="min-h-0 flex-1 overflow-auto overscroll-contain">
          <img src={src} alt={alt} className={zoomed ? "academy-detail" : "h-full w-full object-contain"} />
        </div>
      </dialog>
    </>
  );
}

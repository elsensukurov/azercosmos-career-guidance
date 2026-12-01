export default function Callout({ label = "Tip", children }) {
  return (
    <div className="rounded-3xl border border-stage-4/25 bg-stage-4/10 px-6 py-5">
      <p className="font-display text-[11px] font-bold uppercase tracking-[0.15em] text-stage-4">
        {label}
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{children}</p>
    </div>
  );
}

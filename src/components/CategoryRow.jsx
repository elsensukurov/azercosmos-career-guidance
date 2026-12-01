import { Children } from "react";
import Reveal from "./Reveal";

export default function CategoryRow({ label, children }) {
  return (
    <Reveal as="div" className="grid gap-5 md:grid-cols-[240px_1fr] md:items-stretch">
      <div className="flex items-center justify-center rounded-3xl border border-line bg-paper px-6 py-8 text-center shadow-sm md:py-0">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">{label}</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {Children.map(children, (child, i) => (
          <Reveal delay={i * 80}>{child}</Reveal>
        ))}
      </div>
    </Reveal>
  );
}

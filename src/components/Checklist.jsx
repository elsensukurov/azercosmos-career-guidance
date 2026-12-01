import { Check } from "lucide-react";
import Reveal from "./Reveal";

export default function Checklist({ items }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-paper shadow-sm">
      {items.map((item, i) => (
        <Reveal as="li" key={item} delay={i * 60} className="flex items-center justify-between gap-4 px-6 py-4">
          <span className="text-[15px] leading-snug text-ink">{item}</span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stage-1 text-white">
            <Check size={14} strokeWidth={2.5} />
          </span>
        </Reveal>
      ))}
    </ul>
  );
}

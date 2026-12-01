import { ArrowUpRight } from "lucide-react";
import { stageClasses } from "../config/colors";

export default function TopicCard({ icon: Icon, title, href, color = "stage-2" }) {
  const c = stageClasses[color];
  return (
    <a
      href={href}
      className="group flex items-center justify-between gap-4 rounded-3xl border border-line bg-paper p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="min-w-0">
        <h3 className="font-display text-lg font-bold leading-snug text-ink">{title}</h3>
        <span className={`mt-2.5 inline-flex items-center gap-1.5 font-display text-xs font-semibold ${c.text}`}>
          View now
          <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${c.iconBg} ${c.text} transition-transform group-hover:scale-105`}>
        <Icon size={24} strokeWidth={1.75} />
      </span>
    </a>
  );
}

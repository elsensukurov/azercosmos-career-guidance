import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { checklistKey, loadChecklist } from "../data/checklists";

export default function Checklist({ items, stage = "get-started", color = "stage-1" }) {
  const { user } = useAuth();
  const key = checklistKey(user?.id, stage);
  const [checked, setChecked] = useState(() => loadChecklist(key));

  useEffect(() => {
    setChecked(loadChecklist(key));
  }, [key]);

  const toggle = (index) => {
    const next = { ...checked, [index]: !checked[index] };
    setChecked(next);
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* Private browsing */ }
  };

  const selectedClass = color === "stage-3" ? "peer-checked:border-stage-3 peer-checked:bg-stage-3 peer-checked:text-[#022d51]" : "peer-checked:border-stage-1 peer-checked:bg-stage-1 peer-checked:text-white";

  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item, i) => (
        <li key={`${i}-${item}`}>
          <label className="flex min-h-[76px] cursor-pointer items-center justify-between gap-4 py-4 lg:min-h-[117px] lg:py-[26px]">
            <input
              type="checkbox"
              checked={Boolean(checked[i])}
              onChange={() => toggle(i)}
              className="sr-only peer"
            />
            <span className="max-w-[612px] text-base leading-[1.2] tracking-[-.02em] text-ink peer-checked:text-slate lg:text-[26px]">{item}</span>
            <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full border border-slate/30 text-transparent transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 lg:size-11 ${selectedClass}`}>
              <Check size={18} strokeWidth={2.5} aria-hidden="true" />
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

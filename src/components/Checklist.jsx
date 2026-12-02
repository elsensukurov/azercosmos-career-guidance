import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

function loadSelections(key) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

export default function Checklist({ items, stage = "get-started", color = "stage-1" }) {
  const { user } = useAuth();
  const key = `azc-checklist-v1:${user?.id ?? "guest"}:${stage}`;
  const [checked, setChecked] = useState(() => loadSelections(key));

  useEffect(() => {
    setChecked(loadSelections(key));
  }, [key]);

  const toggle = (index) => {
    const next = { ...checked, [index]: !checked[index] };
    setChecked(next);
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* Private browsing */ }
  };

  const selectedClass = color === "stage-3" ? "peer-checked:border-stage-3 peer-checked:bg-stage-3" : "peer-checked:border-stage-1 peer-checked:bg-stage-1";

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item, i) => (
          <li key={`${i}-${item}`}>
            <label className="flex min-h-[76px] cursor-pointer items-center justify-between gap-4 py-4 hover:bg-paper/60 lg:min-h-[116px]">
              <span className="max-w-[620px] text-base leading-snug text-ink lg:text-2xl">{item}</span>
              <input
                type="checkbox"
                checked={Boolean(checked[i])}
                onChange={() => toggle(i)}
                aria-label={item}
                className="sr-only peer"
              />
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-transparent peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 lg:size-11 ${selectedClass}`}>
                <Check size={18} strokeWidth={2.5} aria-hidden="true" />
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-slate">Selections are saved on this device only.</p>
    </div>
  );
}

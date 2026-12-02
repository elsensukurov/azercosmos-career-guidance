import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export default function Checklist({ items, stage = "get-started", color = "stage-1" }) {
  const { user } = useAuth();
  const key = `azc-checklist-v1:${user?.id ?? "guest"}:${stage}`;
  const [checked, setChecked] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) || "{}");
      setChecked(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {});
    } catch { setChecked({}); }
  }, [key]);

  const toggle = (index) => {
    const next = { ...checked, [index]: !checked[index] };
    setChecked(next);
    try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* Private browsing */ }
  };

  const selectedClass = color === "stage-3" ? "peer-checked:border-stage-3 peer-checked:bg-stage-3" : "peer-checked:border-stage-1 peer-checked:bg-stage-1";

  return (
    <div>
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-paper shadow-sm">
        {items.map((item, i) => (
          <li key={`${i}-${item}`}>
            <label className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4 hover:bg-page-bg">
              <span className="text-[15px] leading-snug text-ink">{item}</span>
              <input
                type="checkbox"
                checked={Boolean(checked[i])}
                onChange={() => toggle(i)}
                aria-label={item}
                className="sr-only peer"
              />
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-transparent peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${selectedClass}`}>
                <Check size={14} strokeWidth={2.5} />
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-slate">Selections are saved on this device only.</p>
    </div>
  );
}

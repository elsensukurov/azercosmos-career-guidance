import useNotes from "../worksheets/useNotes";
import { Check } from "lucide-react";

export default function Checklist({ items, stage }) {
  const [checked, update, message] = useNotes(stage);
  return (
    <>
      <ul className="grid gap-x-3.5 gap-y-4 md:grid-cols-2 lg:gap-y-6">
        {items.map((item, i) => (
          <li key={item}>
            <label className="flex h-full cursor-pointer items-center gap-[18px] rounded-[24px] border border-line bg-paper p-5 text-ink transition-colors hover:border-stage-3 hover:shadow-sm has-checked:border-stage-3 has-checked:bg-[#fef2d3] has-checked:text-[#445a72] lg:min-h-[102px] lg:px-6 lg:py-[22px]">
              <input
                type="checkbox"
                checked={Boolean(checked[i])}
                onChange={() => update(i, !checked[i])}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-[#7990aa] text-transparent peer-checked:border-stage-3 peer-checked:bg-stage-3 peer-checked:text-[#022d51] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink"
              >
                <Check size={16} strokeWidth={2.5} />
              </span>
              <span className="font-medium leading-[1.45] lg:text-[19.44px]">
                {item}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-2 text-xs text-slate empty:hidden">
        {message}
      </p>
    </>
  );
}

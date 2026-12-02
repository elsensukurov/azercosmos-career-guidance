import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Pencil } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

// These prompts are reflection notes, not worksheet fields. Keep them scoped
// to the current browser and user; do not imply they have synced to Neon.
export default function AnswerCards({ questions, stage, color = "stage-2" }) {
  const { user } = useAuth();
  const storageKey = `azc-reflections-v1:${user?.id ?? "guest"}:${stage}`;
  const [answers, setAnswers] = useState({});
  const [open, setOpen] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "{}");
      setAnswers(saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {});
    } catch { setAnswers({}); }
    setOpen({});
  }, [storageKey]);

  const update = (index, text) => {
    const next = { ...answers, [index]: text };
    setAnswers(next);
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Storage may be disabled. */ }
  };

  const training = color === "stage-4";
  const linkColor = training ? "stage-ink" : "text-stage-2";

  return (
    <div className={`mt-7 grid items-start md:grid-cols-2 ${training ? "gap-3.5 lg:mt-[67px]" : "gap-4"}`}>
      {questions.map((question, i) => {
        const expanded = Boolean(open[i]);
        const hasAnswer = Boolean(answers[i]?.trim());
        return (
          <div key={question} className={`rounded-[24px] border border-line bg-paper p-5 lg:p-[30px] ${training ? "" : "shadow-sm"}`}>
            <h3 className="text-[15px] font-medium leading-snug text-ink lg:text-[22px]">{question}</h3>
            <div className={training ? "mt-5 border-t border-dotted border-line pt-4" : "mt-7"}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${stage}-answer-${i}`}
                onClick={() => setOpen((prev) => ({ ...prev, [i]: !prev[i] }))}
                className={`inline-flex items-center ${training ? "gap-2 text-[13px] font-medium" : "gap-1.5 text-xs font-semibold"} ${linkColor} hover:underline focus-visible:outline-2 focus-visible:outline-offset-4`}
              >
                {hasAnswer ? <Check size={14} aria-hidden="true" /> : !training && <Pencil size={13} aria-hidden="true" />}
                {expanded ? "Close answer" : hasAnswer ? "Edit your answer" : "Write your answer"}
                {training ? <ArrowRight size={14} aria-hidden="true" /> : <ArrowUpRight size={13} aria-hidden="true" />}
              </button>
            </div>
            {expanded && (
              <div id={`${stage}-answer-${i}`} className="mt-4">
                <label htmlFor={`${stage}-textarea-${i}`} className="sr-only">Answer: {question}</label>
                <textarea
                  id={`${stage}-textarea-${i}`}
                  rows={4}
                  maxLength={3000}
                  value={answers[i] || ""}
                  onChange={(event) => update(i, event.target.value)}
                  placeholder="Write your thoughts here…"
                  className="w-full resize-y rounded-xl border border-line bg-page-bg p-3 text-sm text-ink outline-none focus:border-current"
                />
                <p className="mt-2 text-xs text-slate" role="status">Saved on this device only — not synced across devices.</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

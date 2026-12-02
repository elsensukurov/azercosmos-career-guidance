import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Pencil } from "lucide-react";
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

  const linkColor = color === "stage-4" ? "text-stage-4" : "text-stage-2";

  return (
    <div className="mt-7 grid items-start gap-4 md:grid-cols-2">
      {questions.map((question, i) => {
        const expanded = Boolean(open[i]);
        const hasAnswer = Boolean(answers[i]?.trim());
        return (
          <div key={question} className="rounded-[24px] border border-line bg-paper p-5 shadow-sm lg:p-[30px]">
            <h3 className="text-[15px] font-medium leading-snug text-ink lg:text-[22px]">{question}</h3>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${stage}-answer-${i}`}
              onClick={() => setOpen((prev) => ({ ...prev, [i]: !prev[i] }))}
              className={`mt-7 inline-flex items-center gap-1.5 text-xs font-semibold ${linkColor} hover:underline focus-visible:outline-2 focus-visible:outline-offset-4`}
            >
              {hasAnswer ? <Check size={14} /> : <Pencil size={13} />}
              {expanded ? "Close answer" : hasAnswer ? "Edit your answer" : "Write your answer"}
              <ArrowUpRight size={13} />
            </button>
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

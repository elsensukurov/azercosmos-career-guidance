import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import useNotes from "../worksheets/useNotes";

export default function AnswerCards({ questions, stage, color = "stage-2" }) {
  const [answers, update, message] = useNotes(stage);
  const [index, setIndex] = useState(0);
  const finished = index === questions.length;
  const worksheet =
    stage === "training"
      ? "07-apprenticeship-application"
      : "03-self-perception-worksheet";
  const primary =
    "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--stage-arrow)] px-4 font-semibold text-[var(--stage-arrow-text,white)] hover:brightness-95 sm:px-[26px]";
  return (
    <form
      data-stage={color}
      onSubmit={(e) => {
        e.preventDefault();
        if (finished) return;
        const field = e.currentTarget.elements.answer;
        if (!field.value.trim()) {
          field.focus();
          return;
        }
        setIndex(index + 1);
        if (index + 1 < questions.length) field.focus();
      }}
      className="mt-7 flex flex-col gap-7 rounded-[30px] border border-line bg-paper p-5 shadow-lg lg:min-h-[541px] lg:px-11 lg:py-10"
    >
      <div className="flex flex-wrap justify-between gap-2 text-sm leading-5 text-slate">
        <span className="stage-ink text-[13px] font-bold uppercase tracking-widest">
          {finished
            ? "Complete"
            : `Question ${index + 1} of ${questions.length}`}
        </span>
        <span role="status">
          {message ||
            (stage === "potential"
              ? "Answers save to your worksheet"
              : "Answers save to your private notes")}
        </span>
      </div>
      <div className="flex gap-2" aria-hidden="true">
        {questions.map((q, i) => (
          <span
            key={q}
            className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-[var(--stage-arrow)]" : "bg-line"}`}
          />
        ))}
      </div>
      <div aria-live="polite" className="flex flex-wrap items-start gap-4">
        {finished && (
          <Check
            className="size-14 rounded-full bg-[var(--stage-arrow)] p-3 text-white"
            aria-hidden="true"
          />
        )}
        <h3
          id={stage + "-question"}
          className="flex-1 font-display text-2xl font-semibold leading-[1.28] tracking-tight text-ink lg:text-[36px]"
        >
          {finished ? "All four answered." : questions[index]}
        </h3>
      </div>
      {finished ? (
        <p className="text-slate">
          {stage === "potential" && message === "Saved to your account"
            ? "Nice work. Your answers are saved — open the worksheet to carry them over, or go back to change anything."
            : "Open the worksheet to continue, or go back to edit your answers."}
        </p>
      ) : (
        <textarea
          aria-labelledby={stage + "-question"}
          name="answer"
          required
          maxLength={3000}
          value={answers[index] ?? ""}
          onChange={(e) => update(index, e.target.value)}
          placeholder="Write your answer here…"
          className="min-h-[148px] resize-y rounded-[18px] border border-line bg-page-bg px-[22px] py-[18px] text-[17px] text-ink"
        />
      )}
      <div className="mt-auto flex flex-wrap items-center gap-3 text-sm sm:text-base">
        {index > 0 && (
          <button
            type="button"
            onClick={() => setIndex(index - 1)}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-line px-5 font-semibold text-ink"
          >
            <ArrowLeft size={18} />
            Back
          </button>
        )}
        {finished ? (
          <Link
            className={primary + " ml-auto"}
            to={"/worksheets/" + worksheet}
          >
            Open the worksheet <ArrowRight size={18} />
          </Link>
        ) : (
          <button
            key="next"
            type="submit"
            disabled={!answers[index]?.trim()}
            className={primary + " ml-auto disabled:cursor-not-allowed"}
          >
            {index === questions.length - 1 ? "Finish" : "Next question"}{" "}
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </form>
  );
}

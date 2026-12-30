import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LockKeyhole,
  Loader2,
  MessageCircle,
  Orbit,
  Sparkles,
  X,
} from "lucide-react";
import {
  answerLimit,
  companions,
  drawQuestions,
  findCompanion,
  topics,
} from "../../shared/companions";
import { request } from "../worksheets/api";
import { useAuth } from "../auth/AuthContext";
import CompanionAvatar from "./CompanionAvatar";
import "./SpaceCompanion.css";

function readDraft(key) {
  try {
    const data = JSON.parse(sessionStorage.getItem(key));
    if (
      topics[data?.step] &&
      Number.isInteger(data.step) &&
      topics.every(
        ([, bank], i) =>
          Number.isInteger(data.questions[i]) &&
          bank[data.questions[i]] &&
          typeof data.answers[i] === "string" &&
          data.answers[i].length <= answerLimit,
      )
    )
      return data;
  } catch {
    /* Storage is optional. */
  }
  return null;
}

function Sky({ match }) {
  return (
    <div className="crew-sky" aria-hidden="true">
      <div className="crew-orbit">
        <div className="crew-ring" />
        <div className="crew-ring" />
        <div className="crew-ring" />
        <svg viewBox="0 0 500 300" fill="currentColor">
          <defs>
            <path
              id="crew-star"
              d="M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11"
            />
          </defs>
          {[
            [40, 148, 1],
            [155, 212, 0.65],
            [295, 45, 0.8],
            [446, 174, 1.2],
            [350, 260, 0.55],
            [70, 260, 0.55],
            [185, 66, 0.55],
          ].map(([x, y, s], i) => (
            <use
              key={x}
              href="#crew-star"
              transform={`translate(${x} ${y}) scale(${s})`}
              fill={i % 2 ? "white" : "#ffcc54"}
            />
          ))}
        </svg>
        {match ? (
          <CompanionAvatar
            item={match}
            key={match.id}
            className="crew-planet crew-match"
          />
        ) : (
          [5, 0, 9, 2, 7].map((i) => (
            <CompanionAvatar
              key={i}
              item={companions[i]}
              className="crew-planet"
            />
          ))
        )}
      </div>
    </div>
  );
}

function useCompanionPanel() {
  const panel = useRef(null);
  useEffect(() => {
    // Avoid covering companion controls with the floating chat launcher.
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.toggleAttribute("data-visible", entry.isIntersecting);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);
  return panel;
}

export function PotentialCompanion() {
  const panel = useCompanionPanel();
  const { user } = useAuth();
  const match = findCompanion(user.companion?.id);
  return (
    <aside
      ref={panel}
      className="crew-panel potential-companion"
      aria-labelledby="companion-heading"
    >
      <div className="potential-crew-layout">
        <div className="potential-crew-copy">
          <div className="crew-label">
            <Sparkles size={17} /> My space companion
          </div>
          <h2 id="companion-heading">
            {match ? (
              <>
                Hi, I am <em>{match.name}!</em>
              </>
            ) : (
              <>
                Find your <em>companion</em>
              </>
            )}
          </h2>
          {match ? (
            <>
              <h3>{match.skill}</h3>
              <p>{match.challenge}</p>
              <button
                type="button"
                className="crew-btn"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("open-career-chat", {
                      detail: { challenge: true },
                    }),
                  )
                }
              >
                <MessageCircle size={18} /> Ask {match.name}
              </button>
            </>
          ) : (
            <>
              <p>
                Answer five questions in My Profile to meet your companion and
                try a challenge based on your interests.
              </p>
              <Link className="crew-btn" to="/profile">
                Go to My Profile <ArrowRight size={17} />
              </Link>
            </>
          )}
        </div>
        <Sky match={match} />
      </div>
    </aside>
  );
}

export default function SpaceCompanion() {
  const { user, setCompanion, reload } = useAuth();
  const match = findCompanion(user.companion?.id);
  const key = "space-quiz-v1:" + user.id;
  const [draft, setDraft] = useState(() => (match ? null : readDraft(key)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [selected, select] = useState(null);
  const gallery = useRef(null);
  const title = useRef(null);
  const panel = useCompanionPanel();
  const step = draft?.step;
  const last = step === topics.length - 1;

  useEffect(() => {
    try {
      if (draft) sessionStorage.setItem(key, JSON.stringify(draft));
      else sessionStorage.removeItem(key);
    } catch {
      /* Continue without restoring on refresh. */
    }
  }, [key, draft]);

  useEffect(() => {
    if (step == null && !revealed) return;
    title.current?.focus({ preventScroll: true });
    const top = panel.current.getBoundingClientRect().top;
    const header = parseFloat(
      getComputedStyle(panel.current).getPropertyValue("--header-height"),
    );
    if (top < header || top > window.innerHeight / 2) {
      panel.current.scrollIntoView({ block: "start" });
    }
  }, [step, revealed, match, panel]);

  function start() {
    setRevealed(false);
    setError("");
    setDraft({
      step: 0,
      questions: drawQuestions(),
      answers: topics.map(() => ""),
    });
  }

  async function save(id) {
    if (busy || match) return;
    const auto = id === undefined;
    setBusy(true);
    setError("");
    try {
      const result = await request(auto ? "/api/chat" : "/api/profile", {
        method: auto ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          auto
            ? {
                action: "match-companion",
                questions: draft.questions,
                answers: draft.answers,
              }
            : { action: "companion", id },
        ),
      });
      gallery.current?.close();
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* Storage unavailable. */
      }
      setCompanion(result.companion);
      setDraft(null);
      setRevealed(true);
    } catch (err) {
      if (err.code === "companion_locked") {
        gallery.current?.close();
        setDraft(null);
        await reload();
        return;
      }
      setError(
        auto && err.code === "unavailable"
          ? "AI matching is unavailable. Try again later or choose a companion yourself."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }

  function next(event) {
    event.preventDefault();
    if (busy || !draft.answers[step].trim()) return;
    if (last) save();
    else setDraft({ ...draft, step: step + 1 });
  }

  const browse = (
    <button
      type="button"
      disabled={busy}
      className="crew-link"
      onClick={() => {
        setError("");
        select(null);
        gallery.current.showModal();
      }}
    >
      Choose from all 20
    </button>
  );

  return (
    <section
      ref={panel}
      aria-labelledby="crew-title"
      className="crew-panel print:hidden"
    >
      {draft && !match ? (
        <form onSubmit={next} className="crew-quiz">
          <div className="crew-side">
            <div className="crew-label">
              <Orbit size={19} /> Question {step + 1} of {topics.length}
            </div>
            <h3>{topics[step][0]}</h3>
            <div className="crew-steps" aria-hidden="true">
              {topics.map(([name], i) => (
                <i className={i <= step ? "lit" : ""} key={name} />
              ))}
            </div>
            <Sky />
          </div>
          <div className="crew-form">
            <button
              className="crew-close"
              type="button"
              aria-label="Discard quiz"
              title="Discard quiz"
              disabled={busy}
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              <X size={20} />
            </button>
            <h2 ref={title} tabIndex={-1} id="crew-title">
              {topics[step][1][draft.questions[step]]}
            </h2>
            <textarea
              key={step}
              aria-labelledby="crew-title"
              aria-describedby="crew-note"
              placeholder="Write a short answer in English or Azerbaijani…"
              value={draft.answers[step]}
              maxLength={answerLimit}
              disabled={busy}
              onChange={(e) => {
                setError("");
                const answers = [...draft.answers];
                answers[step] = e.target.value;
                setDraft({ ...draft, answers });
              }}
            />
            <p id="crew-note">
              Leave out personal details.{" "}
              {last
                ? "Match and save sends your five answers to Groq AI. Your companion will be saved permanently. You cannot retake the quiz or change your companion."
                : "There are no right or wrong answers."}
            </p>
            {error && (
              <div role="alert" className="crew-error">
                {error} {browse}
              </div>
            )}
            <div className="crew-actions">
              <button
                className="crew-link"
                type="button"
                disabled={busy}
                onClick={() => {
                  setError("");
                  setDraft(step ? { ...draft, step: step - 1 } : null);
                }}
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <button
                className="crew-btn"
                disabled={busy || !draft.answers[step].trim()}
              >
                {busy ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Matching…
                  </>
                ) : last ? (
                  <>
                    <Sparkles size={18} />
                    Match and save
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="crew-hero">
          <div className="crew-copy">
            <div className="crew-label">
              <Sparkles size={18} />
              {match ? "My space companion" : "5 questions · About 2 minutes"}
            </div>
            <h2 ref={title} tabIndex={-1} id="crew-title">
              {match ? (
                <>
                  Meet <em>{match.name}</em>
                </>
              ) : (
                <>
                  Find your <em>space companion</em>
                </>
              )}
            </h2>
            {match ? (
              <>
                <p>
                  <strong>{match.skill}</strong> ·{" "}
                  {user.companion.reason || match.tip}
                </p>
                <div className="crew-challenge">
                  <b>First challenge</b> {match.challenge}
                </div>
              </>
            ) : (
              <p>
                Tell us what you enjoy. AI will pair you with one of 20
                companions to explore careers and practise a skill. This quiz is
                ungraded. Once saved, your companion cannot be changed.
              </p>
            )}
            <div className="crew-actions">
              {match && (
                <button
                  className="crew-btn"
                  onClick={() =>
                    window.dispatchEvent(new Event("open-career-chat"))
                  }
                >
                  <MessageCircle size={18} />
                  Chat with {match.name}
                </button>
              )}
              {match ? (
                <Link to="/potential#evaluation" className="crew-link">
                  My Potential <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <button className="crew-btn" onClick={start}>
                    Start quiz <ArrowRight size={18} />
                  </button>
                  {browse}
                </>
              )}
            </div>
          </div>
          <Sky match={match} />
        </div>
      )}
      {!match && (
        <dialog
          ref={gallery}
          className="crew-gallery"
          aria-labelledby="crew-gallery-title"
          onCancel={(e) => {
            if (busy) e.preventDefault();
          }}
          onClose={() => setError("")}
        >
          <header>
            <h2 id="crew-gallery-title">Choose your companion</h2>
            <button
              type="button"
              className="crew-close"
              aria-label="Close"
              disabled={busy}
              onClick={() => gallery.current.close()}
            >
              <X size={20} />
            </button>
            <p>
              Select a companion to preview their skill. You can confirm your
              choice below.
            </p>
            {error && (
              <div className="crew-error" role="alert">
                {error}
              </div>
            )}
          </header>
          <div className="crew-grid">
            {companions.map((item) => (
              <button
                key={item.id}
                disabled={busy}
                aria-pressed={selected === item}
                onClick={() => {
                  select(item);
                  setError("");
                }}
              >
                {selected === item && (
                  <Check size={18} className="absolute top-2 right-2" />
                )}
                <CompanionAvatar item={item} className="w-16 mx-auto mb-2" />
                <strong>{item.name}</strong>
                {item.skill}
              </button>
            ))}
          </div>
          <div className="crew-confirm">
            <div aria-live="polite">
              {selected && (
                <p>
                  <strong>{selected.name}</strong> · {selected.tip}
                </p>
              )}
              <div>
                <LockKeyhole size={14} /> Once confirmed, your choice cannot be
                changed.
              </div>
            </div>
            <button
              className="crew-btn"
              disabled={!selected || busy}
              onClick={() => save(selected.id)}
            >
              {busy
                ? "Saving…"
                : selected
                  ? "Confirm " + selected.name
                  : "Confirm choice"}
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}

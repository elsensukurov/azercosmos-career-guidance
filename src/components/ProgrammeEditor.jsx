import { useState } from "react";
import { nav } from "../config/site";
import { request } from "../worksheets/api";

export default function ProgrammeEditor({ programme, publish }) {
  const [editing, edit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState("");
  async function save(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const stages = Object.fromEntries(
      nav.map(({ to }) => [
        to,
        { timing: data.get(to), plan: data.get(to + "-plan") },
      ]),
    );
    setBusy(true);
    notify("");
    try {
      const result = await request("/api/programme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stages, revision: programme.revision }),
      });
      publish(result);
      edit(false);
      notify("Programme published. All students can now see the changes.");
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  }
  const button =
    "rounded-full bg-stage-1 px-5 py-3 text-sm font-semibold text-white";
  const field =
    "mt-2 block w-full rounded-xl border border-line bg-paper p-3 font-normal";
  return (
    <div className="mt-5">
      {!editing ? (
        <button
          className={button}
          onClick={() => {
            edit(true);
            notify("");
          }}
        >
          Edit programme
        </button>
      ) : (
        <form
          onSubmit={save}
          className="rounded-3xl border border-line bg-paper p-5 sm:p-8"
        >
          <h3 className="font-display text-2xl font-bold">
            Six-month programme
          </h3>
          <p className="mt-2 text-slate">
            Publish confirmed dates and activities for all students. Leave a
            field blank to hide it. Do not include personal details.
          </p>
          <fieldset
            disabled={busy}
            className="mt-6 grid min-w-0 gap-5 md:grid-cols-2"
          >
            {nav.map(({ to, label }) => (
              <fieldset
                key={to}
                className="min-w-0 space-y-3 rounded-2xl bg-card p-4 text-sm font-medium"
              >
                <legend className="rounded-xl bg-card px-3 pt-2 font-display text-lg font-bold">
                  {label}
                </legend>
                <label className="block">
                  Dates or duration
                  <input
                    className={field}
                    name={to}
                    maxLength={100}
                    defaultValue={programme.stages[to]?.timing ?? ""}
                  />
                </label>
                <label className="block">
                  Lesson plan and milestones
                  <textarea
                    className={field}
                    name={to + "-plan"}
                    rows={4}
                    maxLength={600}
                    defaultValue={programme.stages[to]?.plan ?? ""}
                  />
                </label>
              </fieldset>
            ))}
          </fieldset>
          <div className="mt-5 flex flex-wrap gap-4">
            <button disabled={busy} className={button}>
              {busy ? "Publishing…" : "Publish programme"}
            </button>
            <button
              disabled={busy}
              type="button"
              onClick={() => {
                edit(false);
                notify("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <p role="status" className="mt-2 text-sm">
        {message}
      </p>
    </div>
  );
}

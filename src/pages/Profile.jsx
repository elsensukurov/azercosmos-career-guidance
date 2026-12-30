import SpaceCompanion from "../components/SpaceCompanion";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Printer,
  UserRound,
} from "lucide-react";
import "./Records.css";
import { nav } from "../config/site";
import { stageClasses } from "../config/colors";
import { decisions } from "../worksheets/reviews";
import { documentById, documents } from "../data/documents";
import {
  request,
  fetchAnswers,
  fetchProgress,
  progressLabel,
  activityStats,
  percent,
  isFillable,
} from "../worksheets/api";
import {
  entries,
  exportWork,
  preparePhoto,
  writeProfile,
} from "../worksheets/portfolio";

const panel = "rounded-[26px] bg-paper border border-line p-6 sm:p-8";
const button =
  "inline-flex items-center justify-center gap-2 bg-stage-1 text-white rounded-full px-5 py-3 text-sm font-semibold disabled:opacity-50";
const input =
  "mt-2 block w-full rounded-xl border border-line bg-card p-3 font-normal";
const heading = "font-display text-xl font-bold text-ink";

function ProgrammeProgress({ progress, completed, results }) {
  const stages = documents.map(({ items }) => ({
    ...nav.find((item) => item.to === documentById[items[0].id].stagePath),
    result: results?.find(
      (result) => result.to === documentById[items[0].id].stagePath,
    ),
    ...activityStats(items, progress, completed),
  }));
  const finished = stages.reduce((sum, stage) => sum + stage.completed, 0);
  const total = stages.reduce((sum, stage) => sum + stage.total, 0);
  return (
    <section className={panel} aria-labelledby="programme-progress">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="programme-progress" className="font-display text-2xl font-bold">
          Programme progress
        </h2>
        <span className="font-display text-3xl font-bold">
          {percent(finished, total)}%
        </span>
      </div>
      <p className="mt-2 text-sm text-slate">
        {finished} of {total} activities complete, including reading, worksheets
        and placement.
      </p>
      <p className="mt-2 text-sm text-slate">
        To unlock the next stage, average at least 80/100 across the worksheets
        your mentor has graded in this stage.
      </p>
      <ul className="mt-6 grid gap-5">
        {stages.map((stage) => (
          <li key={stage.to}>
            <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
              <span>{stage.label}</span>
              <span className="tabular-nums">
                {stage.completed}/{stage.total} · {stage.pct}%
              </span>
            </div>
            {stage.result && (
              <div className="mt-1 flex flex-wrap justify-between gap-1 text-sm text-slate">
                <span>
                  {stage.result.score == null
                    ? "Not graded"
                    : `Score: ${stage.result.score}/100`}{" "}
                  · {stage.result.graded}/{stage.result.tasks} graded
                </span>
                <span>
                  {stage.result.prerequisite
                    ? "Locked"
                    : stage.result.passed
                      ? "Passed"
                      : "Open"}
                </span>
              </div>
            )}
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-line"
              aria-hidden="true"
            >
              <div
                className={`h-full rounded-full ${stageClasses[stage.color].bg}`}
                style={{ width: stage.pct + "%" }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Identity({ profile, admin }) {
  const [data, set] = useState(profile),
    [busy, working] = useState(false),
    [message, say] = useState("");
  function change(value) {
    set((old) => ({ ...old, ...value }));
    say("");
  }
  async function upload(file) {
    if (!file) return;
    working(true);
    try {
      change({ photo: await preparePhoto(file) });
    } catch (e) {
      say(e.message);
    } finally {
      working(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    working(true);
    try {
      await writeProfile({
        photo: data.photo,
        displayName: data.displayName,
        bio: data.bio,
      });
      say("Profile saved.");
    } catch (e) {
      say(e.message);
    } finally {
      working(false);
    }
  }
  return (
    <form className={panel + " identity"} onSubmit={save}>
      <div className="avatar">
        {data.photo ? (
          <img
            className="size-24 rounded-full object-cover"
            alt="Profile"
            src={data.photo}
          />
        ) : (
          <div className="grid size-24 place-items-center rounded-full bg-card">
            <UserRound size={40} />
          </div>
        )}
      </div>
      <h2 className={heading}>
        {admin ? profile.name || profile.email : "About me"}
      </h2>
      <p className="text-sm text-slate break-all">{profile.email}</p>
      {admin ? (
        <>
          <p>{data.displayName}</p>
          <p className="whitespace-pre-wrap break-words">{data.bio}</p>
        </>
      ) : (
        <>
          <label className="block text-sm font-semibold">
            Profile photo
            <input
              className="mt-2 block w-full text-xs file:mr-2 file:rounded-full file:bg-card file:p-3"
              type="file"
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                upload(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
          {data.photo && (
            <button
              type="button"
              className="text-sm underline"
              onClick={() => change({ photo: "" })}
            >
              Remove photo
            </button>
          )}
          <label className="block text-sm font-semibold">
            Display name
            <input
              required
              maxLength={100}
              className={input}
              value={data.displayName}
              onChange={(e) => change({ displayName: e.target.value })}
            />
          </label>
          <label className="block text-sm font-semibold">
            About me
            <textarea
              rows={4}
              maxLength={800}
              className={input}
              value={data.bio}
              onChange={(e) => change({ bio: e.target.value })}
            />
          </label>
          <p className="text-xs text-slate">
            Your academy can view your profile. Your official name stays on your
            account.
          </p>
          <button disabled={busy} className={button}>
            Save profile
          </button>
          <p role="status" className="text-sm">
            {message}
          </p>
        </>
      )}
    </form>
  );
}

function Certificate({ profile, student }) {
  const [date, set] = useState(profile.certificate),
    [busy, working] = useState(false),
    [message, say] = useState("");
  async function submit(action, file) {
    if (
      !window.confirm(
        (action === "approve"
          ? "Confirm academy approval and publish this certificate for "
          : "Withdraw this certificate from ") +
          profile.email +
          "?",
      )
    )
      return;
    working(true);
    say("");
    try {
      if (file?.size > 2097152) throw Error("Choose a PDF up to 2 MB.");
      const pdf = file
        ? await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = () => reject(Error("File could not be read."));
            reader.readAsDataURL(file);
          })
        : undefined;
      const result = await writeProfile({ student, action, pdf }, "POST");
      set(result.certificate);
    } catch (e) {
      say(e.message);
    } finally {
      working(false);
    }
  }
  return (
    <section className={panel + " certificate text-sm"}>
      <span className="seal">
        <Award size={32} strokeWidth={1.4} />
      </span>
      <h2 className={heading}>Certificate</h2>
      {date ? (
        <>
          <p>Approved on {new Date(date).toLocaleDateString()}</p>
          <a
            className={button}
            href={
              "/api/profile?certificate=1" +
              (student ? "&student=" + encodeURIComponent(student) : "")
            }
          >
            <Download size={16} /> Download certificate
          </a>
        </>
      ) : (
        <p>
          Available after the academy reviews your work and approves your
          certificate.
        </p>
      )}
      {student && (
        <>
          {date ? (
            <button
              disabled={busy}
              onClick={() => submit("revoke")}
              className="block underline"
            >
              Withdraw certificate
            </button>
          ) : (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit("approve", e.currentTarget.pdf.files[0]);
              }}
            >
              <label>
                Approved PDF (up to 2 MB)
                <input
                  className="block w-full my-3"
                  required
                  name="pdf"
                  type="file"
                  accept="application/pdf"
                />
              </label>
              <label className="block">
                <input required type="checkbox" /> I have verified completion
                and academy approval for {profile.email}.
              </label>
              <button className={button} disabled={busy}>
                Publish certificate
              </button>
            </form>
          )}
          <p role="status">{message}</p>
        </>
      )}
    </section>
  );
}

function Work({ doc, name, student, progress }) {
  const [rows, set] = useState(null),
    [error, fail] = useState(""),
    [busy, working] = useState(false);
  async function view() {
    if (rows) return set(null);
    working(true);
    fail("");
    try {
      set(entries(doc, await fetchAnswers(doc.id, student)));
    } catch (e) {
      fail(e.message);
    } finally {
      working(false);
    }
  }
  async function download(print) {
    try {
      await exportWork(doc.title, name, rows, print);
    } catch (e) {
      fail(e.message);
    }
  }
  return (
    <div className="border-t border-line py-4">
      <button
        className="flex w-full items-center justify-between gap-3 text-left"
        disabled={busy}
        aria-expanded={!!rows}
        onClick={view}
      >
        <span className="font-semibold">
          {doc.title}
          <span className="block text-sm text-slate font-normal">
            {progressLabel(progress)} ·{" "}
            {new Date(progress.updatedAt).toLocaleDateString()}
          </span>
        </span>
        <span className="text-sm underline">{rows ? "Close" : "View"}</span>
      </button>
      <Link
        className="inline-flex mt-2 text-sm font-semibold underline"
        state={{ portfolio: true }}
        to={"/worksheets/" + doc.id + (student ? "?student=" + student : "")}
      >
        {student ? "Review worksheet" : "Edit worksheet"}
      </Link>
      {error && <p role="alert">{error}</p>}
      {rows && (
        <div className="mt-4 space-y-4 rounded-xl bg-card p-4">
          {rows.map(({ label, value, page }, i) => (
            <div key={i}>
              <p className="text-sm text-slate">
                p. {page} · {label}
              </p>
              <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {value}
              </p>
            </div>
          ))}
          {rows.length > 0 && (
            <div className="flex gap-3 flex-wrap">
              <button className={button} onClick={() => download(false)}>
                <Download size={16} /> Download PDF
              </button>
              <button
                className="inline-flex items-center gap-2"
                onClick={() => download(true)}
              >
                <Printer size={16} /> Print
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CombinedPDF({ student, name, profile, progress }) {
  const [busy, working] = useState(false),
    [error, say] = useState("");
  async function download() {
    working(true);
    say("");
    try {
      const rows = [];
      for (const group of documents) {
        for (const doc of group.items) {
          if (profile.completed.includes(doc.id))
            rows.push({
              section: group.category,
              label: doc.title,
              value: "Read",
            });
          if (!progress[doc.id]?.filled) continue;
          const data = await fetchAnswers(doc.id, student);
          const answers = entries(doc, data);
          if (answers.length)
            answers[0].section = group.category + " · " + doc.title;
          rows.push(...answers);
          if (data.review?.feedback)
            rows.push({
              label: "Mentor feedback",
              value: data.review.feedback,
            });
        }
      }
      if (profile.completed.includes("placement"))
        rows.push({
          section: "Practical Phases",
          label: "Placement",
          value: "Completed",
        });
      if (!rows.length) throw Error("No saved responses yet.");
      await exportWork("Career portfolio", name, rows, false);
    } catch (e) {
      say(e.message);
    } finally {
      working(false);
    }
  }
  return (
    <div className="mt-4">
      <button disabled={busy} className={button} onClick={download}>
        <Download size={16} />
        {busy ? "Preparing portfolio…" : "Download portfolio PDF"}
      </button>
      <p role="alert">{error}</p>
    </div>
  );
}

function Record({ student }) {
  const [data, set] = useState(null),
    [error, fail] = useState("");
  useEffect(() => {
    let alive = true;
    Promise.all([
      request(
        "/api/profile" +
          (student ? "?student=" + encodeURIComponent(student) : ""),
      ),
      fetchProgress(student),
    ])
      .then(([profile, { progress, stages }]) => {
        if (alive) set({ profile, progress, stages });
      })
      .catch((e) => {
        if (alive) fail(e.message);
      });
    return () => {
      alive = false;
    };
  }, [student]);
  if (!data)
    return (
      <p className="p-10" role="status">
        {error || "Loading profile…"}
      </p>
    );
  const { profile, progress } = data;
  const saved = Object.values(progress).filter((p) => p.filled > 0);
  const empty = !saved.length && !profile.completed.length;
  const browse = !student && (
    <Link className={button} to="/documents">
      <BookOpen size={16} /> Browse materials
    </Link>
  );
  return (
    <div className="bg-constellations">
      <div className="record">
        {student && (
          <Link to="/admin/progress" className="underline">
            Back to progress
          </Link>
        )}
        <h1 className="record-title">
          {student ? "Student record" : "My Profile"}
        </h1>
        {!student && <SpaceCompanion />}
        <div className="record-columns">
          <aside className="min-w-0 space-y-6">
            <Identity profile={profile} admin={student} />
          </aside>
          <div className="min-w-0 space-y-8">
            <section className={panel + " portfolio"}>
              <header>
                <h2 className="font-display text-3xl font-bold">
                  {student ? "Portfolio" : "My portfolio"}
                </h2>
                <span>
                  <b>{saved.length}</b> saved
                </span>
                <span>
                  <b>{saved.filter((p) => p.filled === p.total).length}</b>{" "}
                  complete
                </span>
              </header>
              {empty && (
                <div className="empty-work">
                  <div className="sheets" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div>
                    <p className="mb-5 text-slate">
                      Saved responses appear here automatically. Open a
                      worksheet in the Workbook to edit it.
                    </p>
                    {browse}
                  </div>
                </div>
              )}
              {!empty && (
                <CombinedPDF
                  student={student}
                  name={profile.name || profile.displayName}
                  profile={profile}
                  progress={progress}
                />
              )}
              {Object.entries(progress)
                .filter(([, p]) => p.review?.decision || p.review?.due)
                .map(([id, { review: r }]) => (
                  <div key={id} className="mt-4 rounded-xl bg-card p-4 text-sm">
                    <Link
                      className="font-bold underline"
                      state={{ portfolio: true }}
                      to={
                        "/worksheets/" +
                        id +
                        (student ? "?student=" + student : "")
                      }
                    >
                      {documentById[id].title}
                    </Link>
                    {r.due && (
                      <p className={r.overdue ? "font-bold text-red-600" : ""}>
                        {r.overdue ? "Overdue" : "Due"} · {r.due}
                      </p>
                    )}
                    {r.score != null && (
                      <p className="font-bold">Score: {r.score}/100</p>
                    )}
                    {r.decision && (
                      <p className="mt-1 font-semibold">
                        {decisions[r.decision]}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {r.feedback}
                    </p>
                  </div>
                ))}
              {documents.map(({ category, items }) => {
                const work = items.filter((doc) => progress[doc.id]?.filled);
                const read = items.filter(
                  (doc) =>
                    !isFillable(doc.id) && profile.completed.includes(doc.id),
                );
                const placement =
                  items.some(
                    (d) => d.id === "05-practical-research-worksheet",
                  ) && profile.completed.includes("placement");
                if (!work.length && !read.length && !placement) return null;
                return (
                  <section className="mt-8" key={category}>
                    <h3 className={heading + " mb-3"}>{category}</h3>
                    {read.map((d) => (
                      <p
                        className="mb-2 flex items-center gap-2 text-sm"
                        key={d.id}
                      >
                        <CheckCircle2
                          size={16}
                          className="text-emerald-600 shrink-0"
                        />
                        {d.title}
                      </p>
                    ))}
                    {placement && (
                      <p className="my-2 text-emerald-700">
                        ✓ Practical placement completed
                      </p>
                    )}
                    {work.map((doc) => (
                      <Work
                        key={doc.id}
                        doc={doc}
                        progress={progress[doc.id]}
                        name={profile.name || profile.displayName}
                        student={student}
                      />
                    ))}
                  </section>
                );
              })}
              {!empty && <div className="mt-6">{browse}</div>}
            </section>
            <Certificate profile={profile} student={student} />
            {student && (
              <section className={panel}>
                <h2 className={heading}>Access history</h2>
                <p className="my-3 text-sm text-slate">
                  Recorded sign-ins and explicit sign-outs. Closing a browser
                  does not record a sign-out.
                </p>
                <ul className="max-h-72 overflow-auto">
                  {profile.history.map(({ event, at }, i) => (
                    <li
                      className="flex justify-between gap-2 border-t border-line py-3 text-sm"
                      key={i}
                    >
                      {event === "login" ? "Signed in" : "Signed out"}
                      <time dateTime={at}>{new Date(at).toLocaleString()}</time>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
        <ProgrammeProgress
          results={data.stages}
          progress={progress}
          completed={profile.completed}
        />
      </div>
    </div>
  );
}
export default function Profile() {
  const [params] = useSearchParams();
  const student = params.get("student");
  return <Record key={student || "self"} student={student} />;
}

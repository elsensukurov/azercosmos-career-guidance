import { goToLogin } from "../auth/AuthContext";
import { documentById, documents } from "../data/documents";
import worksheets from "../../shared/catalogue.js";

// ── Worksheet catalogue (existing and native) ─────────────────────────
export { worksheets };
export const isFillable = (id) => (worksheets[id]?.fieldCount ?? 0) > 0;
export const fillableIds = Object.keys(worksheets).filter(isFillable);

// ── API ──────────────────────────────────────────────────────────────────
// Thrown when there is no backend (plain `npm run dev`): the viewer then
// works without saving.
export class NoBackend extends Error {}

export async function request(path, options = {}) {
  const res = await fetch(path, { credentials: "same-origin", ...options });
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  if (!isJson) throw new NoBackend("No backend available.");
  const data = await res.json();
  if (res.status === 401) {
    goToLogin();
    throw new Error("Your session has ended. Please sign in again.");
  }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

const withUser = (params, userId) => {
  if (userId) params.set("user", userId);
  const q = params.toString();
  return `/api/worksheets${q ? `?${q}` : ""}`;
};

export const fetchProgress = (userId) => request(withUser(new URLSearchParams(), userId));

export const fetchAnswers = (docId, userId) => request(withUser(new URLSearchParams({ doc: docId }), userId));

export const saveAnswers = (docId, answers, { keepalive = false } = {}) =>
  request("/api/worksheets", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ doc: docId, answers }),
    keepalive,
  });

export const fetchPlan = (userId) =>
  request(userId ? `/api/plan?user=${encodeURIComponent(userId)}` : "/api/plan");

export const savePlan = (plan, { keepalive = false } = {}) =>
  request("/api/plan", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan }),
    keepalive,
  });

export const fetchAllProgress = () => request("/api/admin/progress");

// AI summary of the answers: one worksheet (docId) or all of them (no docId).
// GET only reads the stored summary; POST creates or refreshes it.
export const fetchSummary = (docId, userId) => {
  const params = new URLSearchParams();
  if (docId) params.set("doc", docId);
  if (userId) params.set("user", userId);
  const q = params.toString();
  return request(`/api/summary${q ? `?${q}` : ""}`);
};

export const createSummary = (docId, userId) =>
  request("/api/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...(docId ? { doc: docId } : {}), ...(userId ? { user: Number(userId) } : {}) }),
  });

// Career helper chat. messages: [{ role: "user" | "assistant", content }]
export const chatAvailable = () => request("/api/chat");

export const sendChat = (messages) =>
  request("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });

// ── Progress helpers ─────────────────────────────────────────────────────
export const countFilled = (answers) =>
  Object.values(answers).filter((v) => v === true || (typeof v === "string" && v.trim() !== "")).length;

export const percent = (filled, total) => (total ? (filled >= total ? 100 : Math.min(99, Math.round((filled / total) * 100))) : 0);

export function worksheetStatus(id, progress) {
  if (!isFillable(id)) return "read";
  if (!progress?.filled) return "not-started";
  return progress.total && progress.filled >= progress.total ? "complete" : "progress";
}

export function progressLabel(p) {
  if (!p?.filled) return "Not started";
  if (p.total && p.filled >= p.total) return "Complete";
  return `${percent(p.filled, p.total)}% filled in`;
}

export function activityStats(items,progress,done=progress?.completed??[]){
 const practical=items.some(d=>d.id==="05-practical-research-worksheet");
 const total=items.length+Number(practical);
 const completed=items.filter(({id})=>isFillable(id)?progress?.[id]?.filled>0&&progress[id].filled===progress[id].total:done.includes(id)).length+Number(practical&&done.includes("placement"));
 return {practical,completed,total,pct:percent(completed,total)};
}

export function findNextWorksheet(progress) {
  const active=fillableIds.filter(id=>!progress?.[id]?.lockedBy&&progress?.[id]?.filled>0&&progress[id].filled<progress[id].total)
    .sort((a,b)=>Date.parse(progress[b].updatedAt)-Date.parse(progress[a].updatedAt))[0];
  if(active)return {doc:documentById[active],...progress[active]};
  for (const { items } of documents) {
    for (const doc of items) {
      if (!isFillable(doc.id)) continue;
      const entry = progress?.[doc.id];
      if (entry?.lockedBy) continue;
      if (!entry || entry.filled < entry.total) {
        return { doc: documentById[doc.id], filled: entry?.filled ?? 0, total: entry?.total ?? 0 };
      }
    }
  }
  return null;
}

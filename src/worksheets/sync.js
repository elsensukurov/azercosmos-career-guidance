import { request } from "./api";

// Keep pending edits across route changes. A separate key for each account
// and document prevents replay into a different session on shared devices.
const memory = new Map(),
  running = new Map(),
  timers = new Map();
const prefix = (owner) => "azc-pending-v1:" + owner + ":";
const keyFor = (owner, topic) => prefix(owner) + topic;
export function local(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function keep(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function pending(owner, topic) {
  const key = keyFor(owner, topic);
  return memory.get(key) ?? local(key);
}
function emit(owner, topic, status, detail) {
  window.dispatchEvent(
    new CustomEvent("learning-sync", {
      detail: { owner, topic, status, detail },
    }),
  );
}
export function stageEdit(owner, topic, changes) {
  const key = keyFor(owner, topic);
  const draft = {
    patch: { ...pending(owner, topic)?.patch, ...changes },
    stamp: crypto.randomUUID(),
    at: Date.now(),
  };
  memory.set(key, draft);
  const durable = keep(key, draft);
  clearTimeout(timers.get(key));
  timers.set(
    key,
    setTimeout(() => flush(owner, topic), 500),
  );
  emit(owner, topic, durable ? "pending" : "volatile");
}
export async function flush(owner, topic) {
  const key = keyFor(owner, topic);
  if (running.has(key)) return running.get(key);
  const draft = pending(owner, topic);
  if (!draft) return;
  clearTimeout(timers.get(key));
  timers.delete(key);
  const work = topic.startsWith("doc:");
  const payload = {
    owner,
    patch: draft.patch,
    ...(work ? { doc: topic.slice(4) } : { topic }),
  };
  const body = JSON.stringify(payload);
  const job = request(
    work ? "/api/worksheets" : topic === "plan" ? "/api/plan" : "/api/worksheets?learning=1",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: body.length < 12000,
      signal: AbortSignal.timeout(15000),
    },
  )
    .then((result) => {
      if (memory.get(key)?.stamp === draft.stamp) memory.delete(key);
      if (local(key)?.stamp === draft.stamp) keep(key, null);
      if (!pending(owner, topic)) emit(owner, topic, "saved", result);
    })
    .catch((err) => {
      emit(
        owner,
        topic,
        local(key)?.stamp === pending(owner, topic)?.stamp
          ? "error"
          : "volatile",
        err.message,
      );
    })
    .finally(() => {
      running.delete(key);
      const next = pending(owner, topic);
      if (next && next.stamp !== draft.stamp) flush(owner, topic);
    });
  running.set(key, job);
  return job;
}
export function startSync(owner) {
  const retry = () => {
    const keys = new Set(memory.keys());
    try {
      for (let i = 0; i < localStorage.length; i++)
        keys.add(localStorage.key(i));
    } catch {
      /* storage disabled */
    }
    for (const key of keys)
      if (key?.startsWith(prefix(owner)) && !timers.has(key))
        flush(owner, key.slice(prefix(owner).length));
  };
  retry();
  const timer = setInterval(retry, 5000);
  window.addEventListener("online", retry);
  window.addEventListener("storage", retry);
  return () => {
    clearInterval(timer);
    window.removeEventListener("online", retry);
    window.removeEventListener("storage", retry);
  };
}

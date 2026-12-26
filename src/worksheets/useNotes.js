import { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { request } from "./api";
import { pending, stageEdit, local, keep, flush } from "./sync";
import { checklistKey } from "../data/checklists";

export default function useNotes(stage) {
  const { user } = useAuth();
  const key = ["potential", "training"].includes(stage)
    ? "azc-reflections-v1:" + user.id + ":" + stage
    : checklistKey(user.id, stage);
  const [values, set] = useState(() => local(key, {}));
  const edited = useRef({});
  const [message, say] = useState("");
  useEffect(() => {
    let active = true;
    const owner = user.id;
    if (user.dev) {
      say("Local preview");
      return;
    }
    const onSync = ({ detail: d }) => {
      if (d.owner === owner && d.topic === stage)
        say(
          d.status === "saved"
            ? "Saved to your account"
            : d.status === "pending"
              ? "Saving…"
              : d.status === "volatile"
                ? "Keep this page open until saved."
                : "Waiting to sync. Changes are on this device.",
        );
    };
    window.addEventListener("learning-sync", onSync);
    async function load() {
      try {
        const cached = local(key, {});
        const pendingBefore = pending(owner, stage)?.patch;
        const data = await request("/api/worksheets?learning=1");
        if (!active) return;
        if (!data[stage] && Object.keys(cached).length && !pendingBefore) {
          await request("/api/worksheets?learning=1", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              owner,
              topic: stage,
              patch: cached,
              initial: true,
            }),
          });
        }
        if (!active) return;
        const next = {
          ...(data[stage] ?? cached),
          ...pendingBefore,
          ...edited.current,
          ...pending(owner, stage)?.patch,
        };
        keep(key, next);
        set(next);
      } catch {
        if (active)
          say("Could not refresh your notes. Showing this device’s copy.");
      }
    }
    load();
    return () => {
      active = false;
      window.removeEventListener("learning-sync", onSync);
      flush(owner, stage);
    };
  }, [key, stage, user.id, user.dev]);
  function update(id, value) {
    edited.current[id] = value;
    const next = { ...values, [id]: value };
    set(next);
    keep(key, next);
    if (!user.dev) stageEdit(user.id, stage, { [id]: value });
  }
  return [values, update, message];
}

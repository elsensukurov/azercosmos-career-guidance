import { useEffect, useState } from "react";
import { fetchProgress } from "./api";

// The signed-in user's progress on every fill-in worksheet:
// { <docId>: { filled, total, updatedAt } }, or null while loading / when
// there's no backend.
export default function useProgress() {
  const [progress, setProgress] = useState(null);
  useEffect(() => {
    let generation = 0;
    function refresh() {
      const current = ++generation;
      fetchProgress()
        .then((data) => {
          if (generation === current)
            setProgress({ ...data.progress, completed: data.completed ?? [] });
        })
        .catch(() => {});
    }
    function onSync({ detail }) {
      if (detail.status === "saved" && detail.topic.startsWith("doc:"))
        refresh();
    }
    window.addEventListener("learning-sync", onSync);
    refresh();
    return () => {
      generation++;
      window.removeEventListener("learning-sync", onSync);
    };
  }, []);
  return progress;
}

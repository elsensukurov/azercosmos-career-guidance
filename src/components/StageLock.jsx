import { LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { PASS_MARK } from "../../shared/progression";

export default function StageLock({ required }) {
  return (
    <div className="my-6 rounded-2xl border border-line bg-paper p-5 text-ink" role="status">
      <p className="flex items-center gap-2 font-display font-semibold">
        <LockKeyhole size={18} aria-hidden="true" /> Tasks locked
      </p>
      <p className="my-2 text-sm">
        Earn at least {PASS_MARK}/100 in {required.label} to unlock these tasks.{" "}
        {required.score == null ? "No score yet." : `Current score: ${required.score}/100.`}
      </p>
      <Link className="font-semibold underline" to={required.to + "?book=workbook#books"}>
        Go to {required.label}
      </Link>
    </div>
  );
}

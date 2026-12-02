import { NavLink } from "react-router-dom";
import { BarChart3, Users } from "lucide-react";

// Admin hero header with pill switcher between Accounts and Progress.
export default function AdminTabs({ title = "Manage", accent = "accounts." }) {
  const tab = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-bold transition-colors ${
      isActive ? "bg-stage-3 text-[#022d51] shadow-sm" : "text-white/85 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="figma-admin-hero mb-7 flex flex-col justify-between gap-6 rounded-[28px] bg-stage-1 p-7 text-white shadow-sm sm:flex-row sm:items-end md:rounded-[36px] md:p-10">
      <h1 className="font-display text-3xl font-bold tracking-tight md:text-5xl">
        {title} <span className="font-light text-white/85">{accent}</span>
      </h1>
      <nav aria-label="Admin" className="inline-flex self-start rounded-full bg-white/10 p-1 backdrop-blur-sm">
        <NavLink to="/admin" end className={tab}>
          <Users size={15} aria-hidden="true" /> Accounts
        </NavLink>
        <NavLink to="/admin/progress" className={tab}>
          <BarChart3 size={15} aria-hidden="true" /> Progress
        </NavLink>
      </nav>
    </div>
  );
}

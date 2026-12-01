import { NavLink } from "react-router-dom";
import { LogOut, Moon, ShieldCheck, Sun, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../config/theme";

// Slim top utility bar: Space Academy brand, Light/Dark theme toggle,
// signed-in user, Admin link (for admins), and Log out.
export default function AccountBar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  if (!user) return null;

  return (
    <div className="bg-navy text-white border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 text-xs md:px-8">
        <div className="flex min-w-0 items-center gap-2 text-white/75">
          <span className="hidden font-display font-semibold tracking-wide text-white/90 sm:inline">
            Space Academy
          </span>
          <span className="hidden text-white/30 sm:inline">|</span>
          <span className="hidden sm:inline text-white/70">Career Guidance</span>
          <span className="inline-flex min-w-0 items-center gap-1.5 sm:ml-3 sm:border-l sm:border-white/15 sm:pl-3">
            <UserRound size={13} aria-hidden="true" className="shrink-0 text-white/70" />
            <span className="truncate">
              {user.dev ? (
                "Local preview — login is off"
              ) : (
                <span className="font-medium text-white">{user.name || user.email}</span>
              )}
            </span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-white/80 hover:bg-white/10 hover:text-white"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
            <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>

          {user.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium hover:bg-white/10 ${
                  isActive ? "bg-white/15 text-white" : "text-white/85"
                }`
              }
            >
              <ShieldCheck size={13} aria-hidden="true" />
              Admin
            </NavLink>
          )}

          {!user.dev && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-white/85 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={13} aria-hidden="true" />
              Log out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

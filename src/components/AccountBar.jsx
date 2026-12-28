import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronDown, LogOut, Moon, ShieldCheck, Sun, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../config/theme";

export default function AccountBar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event) => { if (!menuRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  if (!user) return null;
  return (
    <div className="figma-account-bar relative z-40 border-b border-white/10 bg-navy text-white">
      <div className="home-content flex items-center justify-between gap-1 text-[11px]">
        <div className="flex min-w-0 flex-col text-xs font-semibold leading-tight tracking-wide text-white/90 lg:flex-row lg:items-center lg:gap-3 lg:text-sm">
          <span className="whitespace-nowrap text-[11px] lg:text-[13px]">SPACE ACADEMY</span>
          <span aria-hidden="true" className="hidden text-white/50 lg:inline">/</span>
          <span className="text-balance text-[11px] tracking-normal lg:text-[13px]">Azerbaijan’s National Strategic Career Development Program</span>
        </div>
        <div ref={menuRef} className="relative shrink-0">
          <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(v => !v)} className="flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-white/90 transition-colors hover:bg-white/10 sm:max-w-[220px]">
            <UserRound size={13}/><span className="sr-only sm:not-sr-only sm:truncate">{user.dev ? "Local preview" : (user.name || user.email)}</span><ChevronDown size={13} className={open ? "rotate-180" : ""}/>
          </button>
          {open && <div role="menu" className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-paper p-2 text-ink shadow-2xl">
            <div className="border-b border-line px-3 py-2"><p className="truncate font-display text-sm font-semibold">{user.name || "My account"}</p><p className="truncate text-xs text-slate">{user.email}</p></div>
            <NavLink role="menuitem" to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-card"><UserRound size={16}/> My Profile</NavLink>
            {user.role === "admin" && <NavLink role="menuitem" to="/admin" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-card"><ShieldCheck size={16}/> Admin</NavLink>}
            <div className="mt-1 flex items-center justify-between gap-2 border-t border-line px-3 py-2"><span className="text-xs font-semibold text-slate">Appearance</span><button type="button" role="menuitem" onClick={toggle} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs hover:bg-card">{theme === "dark" ? <Sun size={14}/> : <Moon size={14}/>} {theme === "dark" ? "Light" : "Dark"}</button></div>
            {!user.dev && <button type="button" role="menuitem" onClick={() => { setOpen(false); logout(); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-card"><LogOut size={16}/> Log out</button>}
          </div>}
        </div>
      </div>
    </div>
  );
}

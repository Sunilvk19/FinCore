import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/constants";
import { Badge } from "./ui";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
    isActive ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isAdmin = user?.role === ROLES.ADMIN;

  const links = [
    ...(!isAdmin
      ? [
          { to: "/dashboard", label: "Dashboard" },
          { to: "/transactions", label: "Transactions" },
          { to: "/budgets", label: "Budgets" },
          { to: "/afford", label: "Can I afford?"},
        ]
      : [{ to: "/admin/customers", label: "Customers" }]),
    ...(!isAdmin ? [{ to: "/profile", label: "Profile" }] : []),
  ];

  const logout = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={isAdmin ? "/admin/customers" : "/dashboard"} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">₹</span>
          <span className="text-lg font-bold tracking-tight text-slate-900">FinCore</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right leading-tight">
            <p className="max-w-48 truncate text-sm font-medium text-slate-800">{user?.email}</p>
            <Badge tone={isAdmin ? "purple" : "green"}>{user?.role}</Badge>
          </div>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            Log out
          </button>
        </div>

        <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          ☰
        </button>
      </nav>

      {open && (
        <div className="space-y-1 border-t border-slate-100 px-4 py-3 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>{l.label}</NavLink>
          ))}
          <p className="px-3 pt-2 text-xs text-slate-400">{user?.email}</p>
          <button onClick={logout} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">
            Log out
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;

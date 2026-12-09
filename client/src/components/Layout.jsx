import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getUser } from "../lib/auth";
import { logoutUser } from "../api/auth";

const links = [
  { to: "/dashboard", label: "Dashboard" },
   { to: "/tasks", label: "All Tasks" },
  { to: "/my-tasks", label: "My Tasks" },
  { to: "/projects", label: "Projects" },
  { to: "/templates", label: "Templates" },
 
];

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"}`;

export default function Layout() {
  const user = getUser();

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="flex w-56 flex-col bg-slate-900 p-4 text-slate-200">
        <h2 className="mb-5 text-lg font-semibold">JusticeTrack</h2>
        <nav className="flex flex-1 flex-col gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
          ))}
          {user?.is_admin && <NavLink to="/users" className={linkClass}>Users</NavLink>}
        </nav>
        <div className="mt-4 space-y-2">
          <div className="text-sm">
            {user?.first_name} {user?.last_name}
            <div className="text-xs text-slate-400">{user?.is_admin ? "Admin" : "Member"}</div>
          </div>
          <Button variant="outline" size="sm" className="w-full text-slate-900" onClick={logoutUser}>
            Logout
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
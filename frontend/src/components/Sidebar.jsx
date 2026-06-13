import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = ({ user, onLogout }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Projects", path: "/projects" },
    { name: "Customer", path: "/customers" },
    { name: "Data", path: "/data" },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen((open) => !open)}
        className="md:hidden fixed top-4 left-4 z-50 rounded-lg bg-adminlte-sidebar px-3 py-3 text-white shadow-lg"
      >
        {isOpen ? "✕" : "☰"}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 overflow-hidden bg-adminlte-sidebar text-white transition-transform duration-300 md:static md:w-60 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 px-6 py-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">RAP</h1>
              <p className="text-sm text-slate-200">AdminLTE Style</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-slate-200 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="rounded-3xl bg-adminlte-sidebar-alt p-4 text-sm text-slate-200">
            <p className="font-semibold">Pengguna</p>
            <p className="mt-2 truncate">{user?.username || "Guest"}</p>
            <span className="mt-3 inline-flex rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              {user?.role || "viewer"}
            </span>
          </div>
        </div>

        <nav className="space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-white text-adminlte-sidebar"
                    : "text-slate-200 hover:bg-adminlte-sidebar-alt hover:text-white"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 p-4">
          <button
            onClick={onLogout}
            className="w-full rounded-3xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

import { Link } from "@tanstack/react-router";
import type * as React from "react";
import { app } from "@/app.config";

const linkClass =
  "rounded-md px-2 py-1 text-sm text-body hover:bg-muted data-[status=active]:bg-accent data-[status=active]:text-accent-foreground";

/* The frame around every page: the app's name, the navigation, the page. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-12 max-w-4xl items-center gap-4 px-5">
          <Link to="/" className="font-semibold text-foreground">
            {app.name}
          </Link>
          <nav aria-label="Main" className="flex gap-1">
            <Link to="/" className={linkClass} activeOptions={{ exact: true }}>
              Home
            </Link>
            <Link to="/cohorts" className={linkClass}>
              Cohorts
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto grid max-w-4xl gap-5 px-5 py-6">{children}</main>
    </div>
  );
}

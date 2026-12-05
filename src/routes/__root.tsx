import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { app } from "@/app.config";
import { AppShell } from "@/components/app-shell";
import css from "@/styles/globals.css?url";

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%230f766e'/%3E%3C/svg%3E";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light" },
      { title: app.name },
    ],
    links: [
      { rel: "stylesheet", href: css },
      { rel: "icon", href: favicon },
    ],
  }),
  component: Layout,
  shellComponent: Document,
  notFoundComponent: NotFound,
});

function Layout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-xs font-medium text-muted-foreground">404</p>
      <h1 className="mt-1 text-xl font-semibold tracking-[-0.015em]">
        Page not found
      </h1>
      <p className="mt-2">
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/*
  Writes src/routeTree.gen.ts, the typed list of routes that the typecheck
  needs. `bun run dev` and `bun run build` write it too, and keep it current
  while they run. This is for a new checkout, where neither has run yet.

  Loading the Vite config is enough: the TanStack Start plugin writes the
  file as it starts. Nothing is built or served.
*/
const child = Bun.spawn(
  [
    "node",
    "--input-type=module",
    "--eval",
    'import { resolveConfig } from "vite"; await resolveConfig({}, "build");',
  ],
  { stdout: "inherit", stderr: "inherit" },
);
if ((await child.exited) !== 0)
  throw new Error("Could not write src/routeTree.gen.ts.");

export {};

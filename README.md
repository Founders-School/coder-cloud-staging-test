# Coder Cloud Staging Test

A small sample app that the Coder Cloud staging environment opens in a workspace. It exists so a workspace has something real to clone, install, test, serve and edit. It holds no secrets and calls no outside service, and all of its data is invented.

Do not deploy it. It has no sign-in and no request-forgery protection, because it only ever runs inside a development workspace.

## What it is

A [TanStack Start](https://tanstack.com/start) app (React 19, Vite, Tailwind CSS) with two resources:

- **Cohorts**: list, detail and create.
- **Enrollments**: the students in a cohort. List, create and delete.

Data lives in one JSON file, `.data/store.json`, which Git ignores. The app writes it from the sample data in `src/lib/seed.ts` on first use. There is no database server.

## Run it

You need [Bun](https://bun.sh) 1.3.14 and Node 24.

```sh
bun install
bun run test
bun run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `bun install` | Installs dependencies. No other setup is needed. |
| `bun run test` | Runs the tests. They need no network and finish in under a second. |
| `bun run dev` | Starts the web server on port 3000. |
| `bun run lint` | Checks formatting and lint rules with Biome. |
| `bun run typecheck` | Writes the route tree, then runs TypeScript. |
| `bun run build` | Builds the app, as a check that it compiles. |
| `bun run db:reset` | Deletes `.data/store.json`. The sample data returns on the next request. |

## In a Coder Cloud workspace

The workspace reads [`coder-cloud.json`](coder-cloud.json) and `package.json`, so the repository needs no operator profile.

| Setting | Value |
| --- | --- |
| Package manager | `bun@1.3.14`, from `packageManager` in `package.json` |
| Install | `bun install --frozen-lockfile` |
| Test | `bun run test` |
| Start | `bun run dev` |
| Port | `3000` |
| Health check | `GET /api/health` answers `200` with `{"status":"ok", ...}` |
| Environment variables | None required |

The web server reads three variables that the workspace sets:

| Variable | Effect |
| --- | --- |
| `PORT` | The port to listen on. Default `3000`. |
| `HOST` | The address to listen on. Default `127.0.0.1`. |
| `CODER_CLOUD_ENV` | When set, the dev server accepts any hostname, because the preview hostname is not known in advance. |

`DATA_FILE` moves the data file. The default is `.data/store.json`.

## Check that an edit shows up

Change `tagline` in [`src/app.config.ts`](src/app.config.ts). The home page shows it under the title.

To check that a form writes data, open **Cohorts**, pick a cohort and add a student. `GET /api/cohorts` shows the new count.

## The API

| Method and path | What it does |
| --- | --- |
| `GET /api/health` | Says the server is up. |
| `GET /api/cohorts` | Lists cohorts. |
| `POST /api/cohorts` | Creates a cohort from `{ "name", "startDate" }`. |
| `GET /api/cohorts/:id` | Returns one cohort. |
| `GET /api/cohorts/:id/enrollments` | Lists the cohort's students. |
| `POST /api/cohorts/:id/enrollments` | Enrolls a student from `{ "studentName", "studentEmail" }`. |
| `DELETE /api/enrollments/:id` | Removes a student. |

A refusal answers `{ "error": { "code", "message", "fields" } }` with status 400, 404, 405 or 409.

## Where things are

| Path | Contents |
| --- | --- |
| `src/routes` | Pages, and the `/api` route. |
| `src/components` | The page frame, forms and small UI parts. |
| `src/contracts` | Zod schemas shared by the browser and the server. |
| `src/operations` | One file of use cases per resource, and the server functions that pages call. |
| `src/models` | The only code that reads and changes rows. |
| `src/resources` | The REST handler and the browser's client for it. |
| `src/lib` | The JSON data store, the sample data and formatting helpers. |
| `tests` | Unit tests, and API tests that send real `Request` objects through the route's handler. |

## Exercise: fix a failing test

The `main` branch is green. The branch `exercise/failing-test` has one deliberate bug for an agent to find and fix.

```sh
git switch exercise/failing-test
bun run test
```

One test in `tests/format.test.ts` fails: `pluralize(1, "student")` returns `"1 students"`. The bug is one line in `src/lib/format.ts`, marked with an `EXERCISE` comment. The fix is done when `bun run test` passes and the home page reads "1 student" for a cohort with one student.

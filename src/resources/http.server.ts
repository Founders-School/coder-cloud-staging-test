import { app } from "../app.config";
import { type Database, database } from "../lib/database.server";
import {
  type AnyOperation,
  dispatch,
  OperationError,
} from "../operations/define";
import { type OperationName, operations } from "../operations/registry";

/*
  The REST API under /api. Each route names an operation and says how to
  build its input from the URL and the JSON body. The operation does the
  rest, so the API and the pages cannot disagree.

    GET    /api/health
    GET    /api/cohorts
    POST   /api/cohorts
    GET    /api/cohorts/:id
    GET    /api/cohorts/:id/enrollments
    POST   /api/cohorts/:id/enrollments
    DELETE /api/enrollments/:id

  A refusal answers { "error": { "code", "message", "fields"? } }.
*/

type Params = Record<string, string>;
type Route = {
  method: "GET" | "POST" | "DELETE";
  pattern: string;
  operation: OperationName;
  /* The status of a success. 200 unless said. */
  status?: number;
  input: (params: Params, body: unknown) => unknown;
};

const body = (_params: Params, value: unknown) => value;
const none = () => ({});

export const routes: Route[] = [
  { method: "GET", pattern: "/cohorts", operation: "cohort.list", input: none },
  {
    method: "POST",
    pattern: "/cohorts",
    operation: "cohort.create",
    status: 201,
    input: body,
  },
  {
    method: "GET",
    pattern: "/cohorts/:id",
    operation: "cohort.get",
    input: ({ id }) => ({ id }),
  },
  {
    method: "GET",
    pattern: "/cohorts/:id/enrollments",
    operation: "enrollment.list",
    input: ({ id }) => ({ cohortId: id }),
  },
  {
    method: "POST",
    pattern: "/cohorts/:id/enrollments",
    operation: "enrollment.create",
    status: 201,
    input: ({ id }, value) => ({
      ...(value && typeof value === "object" ? value : {}),
      cohortId: id,
    }),
  },
  {
    method: "DELETE",
    pattern: "/enrollments/:id",
    operation: "enrollment.delete",
    input: ({ id }) => ({ id }),
  },
];

const statuses = { invalid: 400, not_found: 404, conflict: 409 } as const;

function json(value: unknown, status = 200, headers: HeadersInit = {}) {
  return Response.json(value, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function refuse(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>,
  headers?: HeadersInit,
) {
  return json(
    { error: { code, message, ...(fields ? { fields } : {}) } },
    status,
    headers,
  );
}

/* The path's parameters when it fits the pattern, or null. */
export function matchPath(pattern: string, path: string): Params | null {
  const want = pattern.split("/").filter(Boolean);
  const have = path.split("/").filter(Boolean);
  if (want.length !== have.length) return null;
  const params: Params = {};
  for (const [index, part] of want.entries()) {
    const value = have[index] ?? "";
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(value);
    else if (part !== value) return null;
  }
  return params;
}

async function readBody(request: Request): Promise<unknown> {
  const text = await request.text();
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new OperationError("invalid", "Send the body as JSON.");
  }
}

/** Answers one request to /api. `db` is the app's database unless a test passes its own. */
export async function handleApiRequest(
  request: Request,
  db: Database = database(),
): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/^\/api(?=\/|$)/, "");

  if (path === "/health") {
    if (request.method !== "GET")
      return refuse(405, "method_not_allowed", "Use GET.", undefined, {
        Allow: "GET",
      });
    return json({
      status: "ok",
      app: app.slug,
      cohorts: db.read().cohorts.length,
    });
  }

  const matching = routes.flatMap((route) => {
    const params = matchPath(route.pattern, path);
    return params ? [{ route, params }] : [];
  });
  if (!matching.length) return refuse(404, "not_found", "No such resource.");

  const match = matching.find(({ route }) => route.method === request.method);
  if (!match) {
    const allow = matching.map(({ route }) => route.method).join(", ");
    return refuse(405, "method_not_allowed", `Use ${allow}.`, undefined, {
      Allow: allow,
    });
  }

  try {
    const { route, params } = match;
    const input = route.input(
      params,
      route.method === "GET" ? undefined : await readBody(request),
    );
    const operation: AnyOperation = operations[route.operation];
    return json(dispatch(db, operation, input), route.status);
  } catch (error) {
    if (error instanceof OperationError)
      return refuse(
        statuses[error.code],
        error.code,
        error.message,
        error.fields,
      );
    console.error(error);
    return refuse(500, "internal", "Something went wrong.");
  }
}

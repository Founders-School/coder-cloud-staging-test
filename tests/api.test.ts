import { expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ApiError, createApiClient } from "../src/resources/client";
import { handleApiRequest, matchPath } from "../src/resources/http.server";
import { Route } from "../src/routes/api/$";
import { missingId, sampleCohortA, testDatabase } from "./helpers";

/*
  The REST API, with real Request objects through the handler the /api route
  uses. Nothing listens on a port and nothing leaves the process.
*/
const origin = "http://localhost:3000";

function call(db: ReturnType<typeof testDatabase>) {
  return (method: string, path: string, body?: unknown) =>
    handleApiRequest(
      new Request(origin + path, {
        method,
        headers:
          body === undefined ? {} : { "Content-Type": "application/json" },
        body:
          body === undefined
            ? undefined
            : typeof body === "string"
              ? body
              : JSON.stringify(body),
      }),
      db,
    );
}

test("matchPath reads the parameters out of a path", () => {
  expect(matchPath("/cohorts/:id", "/cohorts/abc")).toEqual({ id: "abc" });
  expect(matchPath("/cohorts/:id", "/cohorts/abc/")).toEqual({ id: "abc" });
  expect(matchPath("/cohorts/:id", "/cohorts")).toBeNull();
  expect(matchPath("/cohorts", "/enrollments")).toBeNull();
});

test("GET /api/health answers ok without touching a record", async () => {
  const response = await call(testDatabase())("GET", "/api/health");
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual({
    status: "ok",
    app: "coder-cloud-staging-test",
    cohorts: 2,
  });
});

test("POST /api/cohorts creates a cohort that GET then returns", async () => {
  const send = call(testDatabase());
  const created = await send("POST", "/api/cohorts", {
    name: "Summer",
    startDate: "2027-06-07",
  });
  expect(created.status).toBe(201);
  const cohort = await created.json();
  expect(cohort).toEqual({
    id: "00000000-0000-4000-8000-000000000001",
    name: "Summer",
    startDate: "2027-06-07",
    enrollmentCount: 0,
  });

  const fetched = await send("GET", `/api/cohorts/${cohort.id}`);
  expect(fetched.status).toBe(200);
  expect(await fetched.json()).toEqual(cohort);

  const list = await (await send("GET", "/api/cohorts")).json();
  expect(list.map((item: { name: string }) => item.name)).toEqual([
    "Sample Cohort A",
    "Sample Cohort B",
    "Summer",
  ]);
});

test("a bad body is a 400 with the messages by field", async () => {
  const send = call(testDatabase());
  const invalid = await send("POST", "/api/cohorts", { name: "" });
  expect(invalid.status).toBe(400);
  expect(await invalid.json()).toEqual({
    error: {
      code: "invalid",
      message: "Check the highlighted fields.",
      fields: {
        name: ["Enter a cohort name."],
        startDate: ["Enter a start date."],
      },
    },
  });

  const notJson = await send("POST", "/api/cohorts", "{ not json");
  expect(notJson.status).toBe(400);
  expect((await notJson.json()).error.message).toBe("Send the body as JSON.");
});

test("enrollments are created under a cohort, refused twice, and deleted", async () => {
  const send = call(testDatabase());
  const path = `/api/cohorts/${sampleCohortA}/enrollments`;
  const student = {
    studentName: "Sample Student Five",
    studentEmail: "student.five@example.com",
  };

  const created = await send("POST", path, student);
  expect(created.status).toBe(201);
  const enrollment = await created.json();
  expect(enrollment.cohortId).toBe(sampleCohortA);

  // The cohort in the URL wins over one in the body.
  const moved = await send("POST", path, { ...student, cohortId: missingId });
  expect(moved.status).toBe(409);

  expect(await (await send("GET", path)).json()).toHaveLength(3);

  const removed = await send("DELETE", `/api/enrollments/${enrollment.id}`);
  expect(removed.status).toBe(200);
  expect(await (await send("GET", path)).json()).toHaveLength(2);
  expect(
    (await send("DELETE", `/api/enrollments/${enrollment.id}`)).status,
  ).toBe(404);
});

test("unknown paths are 404 and wrong methods are 405 with Allow", async () => {
  const send = call(testDatabase());
  expect((await send("GET", "/api/nothing")).status).toBe(404);
  expect((await send("GET", `/api/cohorts/${missingId}`)).status).toBe(404);
  expect((await send("GET", "/api/cohorts/not-an-id")).status).toBe(400);

  const wrong = await send("DELETE", "/api/cohorts");
  expect(wrong.status).toBe(405);
  expect(wrong.headers.get("Allow")).toBe("GET, POST");
});

test("the browser client speaks the same API and throws ApiError on a refusal", async () => {
  const db = testDatabase();
  const api = createApiClient(
    (path, init) => handleApiRequest(new Request(origin + path, init), db),
    "/api",
  );

  const cohort = await api.cohorts.create({
    name: "Client",
    startDate: "2027-09-01",
  });
  expect((await api.cohorts.get(cohort.id)).name).toBe("Client");
  await api.enrollments.create(cohort.id, {
    studentName: "Sample Student Six",
    studentEmail: "student.six@example.com",
  });
  expect(await api.enrollments.list(cohort.id)).toHaveLength(1);

  const error = await api.cohorts
    .create({ name: "", startDate: "2027-09-01" })
    .catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ApiError);
  expect((error as ApiError).status).toBe(400);
  expect((error as ApiError).fields.name).toEqual(["Enter a cohort name."]);
});

test("the /api route runs the handler against the app's data file", async () => {
  // The route uses the app's own database, so point it at a throwaway file.
  const directory = mkdtempSync(join(tmpdir(), "coder-cloud-staging-test-"));
  process.env.DATA_FILE = join(directory, "store.json");
  try {
    const server = Route.options.server as unknown as {
      handlers: {
        ANY: (context: { request: Request }) => Promise<Response>;
      };
    };
    const response = await server.handlers.ANY({
      request: new Request(`${origin}/api/health`),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok", cohorts: 2 });
  } finally {
    delete process.env.DATA_FILE;
    rmSync(directory, { recursive: true, force: true });
  }
});

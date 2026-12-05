import { afterAll, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createFileDatabase,
  createMemoryDatabase,
} from "../src/lib/database.server";
import { seedData } from "../src/lib/seed";

/* The file database writes outside the checkout, so a test run leaves no files behind. */
const directory = mkdtempSync(join(tmpdir(), "coder-cloud-staging-test-"));
afterAll(() => rmSync(directory, { recursive: true, force: true }));

test("the sample data is fictional and consistent", () => {
  const data = seedData();
  expect(data.cohorts.length).toBeGreaterThan(0);
  const cohortIds = new Set(data.cohorts.map((cohort) => cohort.id));
  for (const enrollment of data.enrollments) {
    expect(cohortIds.has(enrollment.cohortId)).toBe(true);
    expect(enrollment.studentEmail).toEndWith("@example.com");
  }
});

test("a memory database keeps a change and drops one that throws", () => {
  const db = createMemoryDatabase();
  const before = db.read().cohorts.length;
  db.write((data) => {
    data.cohorts.pop();
  });
  expect(db.read().cohorts.length).toBe(before - 1);
  expect(() =>
    db.write((data) => {
      data.cohorts.length = 0;
      throw new Error("stop");
    }),
  ).toThrow("stop");
  expect(db.read().cohorts.length).toBe(before - 1);
});

test("a file database starts from the sample data and keeps what is written", () => {
  const path = join(directory, "nested", "store.json");
  const db = createFileDatabase(path);
  expect(existsSync(path)).toBe(false);
  expect(db.read()).toEqual(seedData());
  expect(existsSync(path)).toBe(true);

  db.write((data) => {
    data.cohorts.push({
      id: "11111111-1111-4111-8111-111111111111",
      name: "Written",
      startDate: "2027-06-01",
      createdAt: "2027-01-01T00:00:00.000Z",
    });
  });

  // A second handle on the same file sees the row: nothing is cached.
  const again = createFileDatabase(path);
  expect(again.read().cohorts.map((cohort) => cohort.name)).toContain(
    "Written",
  );
  expect(JSON.parse(readFileSync(path, "utf8")).cohorts).toHaveLength(
    seedData().cohorts.length + 1,
  );
  expect(existsSync(`${path}.pending`)).toBe(false);
});

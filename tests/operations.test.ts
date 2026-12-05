import { expect, test } from "bun:test";
import { dispatch, OperationError } from "../src/operations/define";
import { operations } from "../src/operations/registry";
import { webCommand, webQuery } from "../src/operations/web.server";
import {
  missingId,
  sampleCohortA,
  sampleCohortB,
  testDatabase,
} from "./helpers";

function refusal(run: () => unknown): OperationError {
  try {
    run();
  } catch (error) {
    if (error instanceof OperationError) return error;
    throw error;
  }
  throw new Error("Expected a refusal.");
}

test("every operation is registered under its own name", () => {
  for (const [name, operation] of Object.entries(operations))
    expect<string>(operation.name).toBe(name);
});

test("cohort.list sorts by start date and counts students", () => {
  const db = testDatabase();
  expect(dispatch(db, operations["cohort.list"], {})).toEqual([
    {
      id: sampleCohortA,
      name: "Sample Cohort A",
      startDate: "2027-01-11",
      enrollmentCount: 2,
    },
    {
      id: sampleCohortB,
      name: "Sample Cohort B",
      startDate: "2027-03-08",
      enrollmentCount: 1,
    },
  ]);
});

test("cohort.create saves a cohort that cohort.get then returns", () => {
  const db = testDatabase();
  const created = dispatch(db, operations["cohort.create"], {
    name: " Winter ",
    startDate: "2026-12-15",
  });
  expect(created).toEqual({
    id: "00000000-0000-4000-8000-000000000001",
    name: "Winter",
    startDate: "2026-12-15",
    enrollmentCount: 0,
  });
  expect(dispatch(db, operations["cohort.get"], { id: created.id })).toEqual(
    created,
  );
  // The earliest start date is listed first.
  expect(dispatch(db, operations["cohort.list"], {})[0]?.name).toBe("Winter");
});

test("an invalid input is refused with messages by field, and nothing is saved", () => {
  const db = testDatabase();
  const error = refusal(() =>
    dispatch(db, operations["cohort.create"], { name: "", startDate: "soon" }),
  );
  expect(error.code).toBe("invalid");
  expect(error.message).toBe("Check the highlighted fields.");
  expect(error.fields).toEqual({
    name: ["Enter a cohort name."],
    startDate: ["Enter a start date."],
  });
  expect(db.read().cohorts).toHaveLength(2);
});

test("a missing cohort is not found", () => {
  const db = testDatabase();
  expect(
    refusal(() => dispatch(db, operations["cohort.get"], { id: missingId }))
      .code,
  ).toBe("not_found");
  expect(
    refusal(() =>
      dispatch(db, operations["enrollment.create"], {
        cohortId: missingId,
        studentName: "Sample Student",
        studentEmail: "sample@example.com",
      }),
    ).code,
  ).toBe("not_found");
});

test("a student enrolls once per cohort, whatever the email's case", () => {
  const db = testDatabase();
  const enrollment = dispatch(db, operations["enrollment.create"], {
    cohortId: sampleCohortB,
    studentName: "Sample Student Four",
    studentEmail: "Student.Four@example.com",
  });
  expect(enrollment).toEqual({
    id: "00000000-0000-4000-8000-000000000001",
    cohortId: sampleCohortB,
    studentName: "Sample Student Four",
    studentEmail: "student.four@example.com",
    enrolledAt: "2027-01-01T12:00:00.000Z",
  });

  const again = refusal(() =>
    dispatch(db, operations["enrollment.create"], {
      cohortId: sampleCohortB,
      studentName: "Sample Student Four",
      studentEmail: "student.four@EXAMPLE.com",
    }),
  );
  expect(again.code).toBe("conflict");
  expect(again.fields?.studentEmail).toBeDefined();

  // The same person may join another cohort.
  dispatch(db, operations["enrollment.create"], {
    cohortId: sampleCohortA,
    studentName: "Sample Student Four",
    studentEmail: "student.four@example.com",
  });
  expect(
    dispatch(db, operations["enrollment.list"], { cohortId: sampleCohortA }),
  ).toHaveLength(3);
});

test("enrollment.delete removes one student and refuses a second time", () => {
  const db = testDatabase();
  const [first] = dispatch(db, operations["enrollment.list"], {
    cohortId: sampleCohortA,
  });
  if (!first) throw new Error("The sample cohort has no students.");
  expect(
    dispatch(db, operations["enrollment.delete"], { id: first.id }),
  ).toEqual({ id: first.id });
  expect(
    dispatch(db, operations["cohort.get"], { id: sampleCohortA })
      .enrollmentCount,
  ).toBe(1);
  expect(
    refusal(() =>
      dispatch(db, operations["enrollment.delete"], { id: first.id }),
    ).code,
  ).toBe("not_found");
});

test("the server functions' entry point runs reads by name and refuses writes", () => {
  const db = testDatabase();
  expect(webQuery("cohort.list", {}, db)).toHaveLength(2);
  expect(refusal(() => webQuery("cohort.create", {}, db)).code).toBe(
    "not_found",
  );
  expect(refusal(() => webQuery("constructor", {}, db)).code).toBe("not_found");
  expect(
    webCommand("cohort.create", { name: "Named", startDate: "2027-05-01" }, db),
  ).toMatchObject({ name: "Named" });
});

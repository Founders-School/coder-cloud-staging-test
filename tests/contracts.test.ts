import { expect, test } from "bun:test";
import { cohortFields, cohortNameMax } from "../src/contracts/cohort";
import { enrollmentFields } from "../src/contracts/enrollment";

test("a cohort needs a name and a real calendar date", () => {
  expect(
    cohortFields.parse({ name: "  Spring  ", startDate: "2027-03-08" }),
  ).toEqual({ name: "Spring", startDate: "2027-03-08" });
  expect(
    cohortFields.safeParse({ name: " ", startDate: "2027-03-08" }).success,
  ).toBe(false);
  expect(
    cohortFields.safeParse({ name: "Spring", startDate: "2027-02-30" }).success,
  ).toBe(false);
  expect(
    cohortFields.safeParse({
      name: "x".repeat(cohortNameMax + 1),
      startDate: "2027-03-08",
    }).success,
  ).toBe(false);
});

test("a cohort refuses fields it does not know", () => {
  expect(
    cohortFields.safeParse({
      name: "Spring",
      startDate: "2027-03-08",
      id: "mine",
    }).success,
  ).toBe(false);
});

test("an enrollment trims the name and lowercases the email", () => {
  expect(
    enrollmentFields.parse({
      studentName: " Sample Student ",
      studentEmail: " Sample.Student@Example.com ",
    }),
  ).toEqual({
    studentName: "Sample Student",
    studentEmail: "sample.student@example.com",
  });
  expect(
    enrollmentFields.safeParse({
      studentName: "Sample Student",
      studentEmail: "not-an-email",
    }).success,
  ).toBe(false);
});

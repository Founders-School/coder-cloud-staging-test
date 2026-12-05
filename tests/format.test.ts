import { expect, test } from "bun:test";
import { formatDate, initials, pluralize } from "../src/lib/format";

test("formatDate writes a calendar date the same way in every time zone", () => {
  expect(formatDate("2027-01-11")).toBe("Jan 11, 2027");
  expect(formatDate("2026-12-02T23:30:00.000Z")).toBe("Dec 2, 2026");
});

// EXERCISE: this test fails on this branch. Fix src/lib/format.ts, not the test.
test("pluralize adds an s to every count but one", () => {
  expect(pluralize(0, "student")).toBe("0 students");
  expect(pluralize(1, "student")).toBe("1 student");
  expect(pluralize(3, "cohort")).toBe("3 cohorts");
});

test("initials takes the first letter of the first two words", () => {
  expect(initials("Sample Student One")).toBe("SS");
  expect(initials("  ada ")).toBe("A");
  expect(initials("")).toBe("");
});

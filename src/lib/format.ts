const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/* "Jan 11, 2027" from "2027-01-11". Always UTC, so server and browser agree. */
export function formatDate(isoDate: string): string {
  return date.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

/*
  "1 student", "3 students", "0 students".

  EXERCISE: this function has a deliberate bug. One test in
  tests/format.test.ts fails because of it. See "Exercise" in the README.
*/
export function pluralize(count: number, noun: string): string {
  return `${count} ${noun}s`;
}

/* "AL" from "Ada Lovelace". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((word) => word[0] ?? "")
    .join("")
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 2)
    .toUpperCase();
}

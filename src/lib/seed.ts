import type { Data } from "./database.server";

/*
  The sample data a new checkout starts with. Everything here is invented:
  the cohorts are placeholders and the students are fictional people at
  example.com, a domain reserved for documentation.
*/
export function seedData(): Data {
  return {
    cohorts: [
      {
        id: "0c1f5a52-3b0e-4d0a-9a4e-000000000001",
        name: "Sample Cohort A",
        startDate: "2027-01-11",
        createdAt: "2026-12-01T09:00:00.000Z",
      },
      {
        id: "0c1f5a52-3b0e-4d0a-9a4e-000000000002",
        name: "Sample Cohort B",
        startDate: "2027-03-08",
        createdAt: "2026-12-01T09:05:00.000Z",
      },
    ],
    enrollments: [
      {
        id: "7d2e9b10-6c4f-4f6b-8b1d-000000000001",
        cohortId: "0c1f5a52-3b0e-4d0a-9a4e-000000000001",
        studentName: "Sample Student One",
        studentEmail: "student.one@example.com",
        enrolledAt: "2026-12-02T10:00:00.000Z",
      },
      {
        id: "7d2e9b10-6c4f-4f6b-8b1d-000000000002",
        cohortId: "0c1f5a52-3b0e-4d0a-9a4e-000000000001",
        studentName: "Sample Student Two",
        studentEmail: "student.two@example.com",
        enrolledAt: "2026-12-02T10:30:00.000Z",
      },
      {
        id: "7d2e9b10-6c4f-4f6b-8b1d-000000000003",
        cohortId: "0c1f5a52-3b0e-4d0a-9a4e-000000000002",
        studentName: "Sample Student Three",
        studentEmail: "student.three@example.com",
        enrolledAt: "2026-12-03T14:00:00.000Z",
      },
    ],
  };
}

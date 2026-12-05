import { z } from "zod";
import { cohortId } from "./cohort";

export const enrollmentId = z.uuid();
export const enrollmentRef = z.object({ id: enrollmentId });

/** The longest student name, in characters. */
export const studentNameMax = 120;

/* The body of POST /api/cohorts/:id/enrollments: who is joining. */
export const enrollmentFields = z.strictObject({
  studentName: z
    .string()
    .trim()
    .min(1, "Enter the student's name.")
    .max(
      studentNameMax,
      `Keep the name to ${studentNameMax} characters or fewer.`,
    ),
  studentEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address.")),
});
export type EnrollmentFields = z.output<typeof enrollmentFields>;

/* The operation's input: the cohort from the URL, the student from the body. */
export const enrollmentInput = z.strictObject({
  cohortId,
  ...enrollmentFields.shape,
});

export const enrollment = enrollmentRef.extend({
  cohortId,
  studentName: z.string(),
  studentEmail: z.string(),
  enrolledAt: z.iso.datetime(),
});
export type Enrollment = z.output<typeof enrollment>;

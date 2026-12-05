import { z } from "zod";

/*
  Contracts are the shapes that cross the wire: what a form sends and what
  the server answers. The browser and the server both import them.
*/

export const cohortId = z.uuid();
export const cohortRef = z.object({ id: cohortId });

/** The longest cohort name, in characters. */
export const cohortNameMax = 120;

export const cohortFields = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, "Enter a cohort name.")
    .max(
      cohortNameMax,
      `Keep the cohort name to ${cohortNameMax} characters or fewer.`,
    ),
  startDate: z.iso.date("Enter a start date."),
});
export type CohortFields = z.output<typeof cohortFields>;

export const cohort = cohortRef.extend({
  ...cohortFields.shape,
  enrollmentCount: z.number().int().nonnegative(),
});
export type Cohort = z.output<typeof cohort>;

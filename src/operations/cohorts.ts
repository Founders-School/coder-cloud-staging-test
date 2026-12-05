import { z } from "zod";
import { cohort, cohortFields, cohortRef } from "../contracts/cohort";
import { createCohort, findCohort, listCohorts } from "../models/cohort.server";
import { defineOperation, found } from "./define";

export const listCohortsOperation = defineOperation({
  name: "cohort.list",
  description: "Lists every cohort, the earliest start date first.",
  kind: "read",
  input: z.strictObject({}),
  output: z.array(cohort),
  handler: (db) => listCohorts(db),
});

export const getCohortOperation = defineOperation({
  name: "cohort.get",
  description: "Returns one cohort.",
  kind: "read",
  input: cohortRef,
  output: cohort,
  handler: (db, { id }) => found(findCohort(db, id), "Cohort not found."),
});

export const createCohortOperation = defineOperation({
  name: "cohort.create",
  description: "Creates a cohort.",
  kind: "write",
  input: cohortFields,
  output: cohort,
  handler: (db, fields) => createCohort(db, fields),
});

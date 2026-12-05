import { z } from "zod";
import { cohortId } from "../contracts/cohort";
import {
  enrollment,
  enrollmentInput,
  enrollmentRef,
} from "../contracts/enrollment";
import { findCohort } from "../models/cohort.server";
import {
  createEnrollment,
  deleteEnrollment,
  findEnrollmentByEmail,
  listEnrollments,
} from "../models/enrollment.server";
import { defineOperation, found, OperationError } from "./define";

export const listEnrollmentsOperation = defineOperation({
  name: "enrollment.list",
  description: "Lists a cohort's students, in the order they enrolled.",
  kind: "read",
  input: z.strictObject({ cohortId }),
  output: z.array(enrollment),
  handler: (db, { cohortId }) => {
    found(findCohort(db, cohortId), "Cohort not found.");
    return listEnrollments(db, cohortId);
  },
});

export const createEnrollmentOperation = defineOperation({
  name: "enrollment.create",
  description: "Enrolls a student in a cohort. An email can enroll once.",
  kind: "write",
  input: enrollmentInput,
  output: enrollment,
  handler: (db, { cohortId, ...fields }) => {
    found(findCohort(db, cohortId), "Cohort not found.");
    if (findEnrollmentByEmail(db, cohortId, fields.studentEmail))
      throw new OperationError(
        "conflict",
        "This student is already enrolled.",
        { studentEmail: ["This email is already enrolled in the cohort."] },
      );
    return createEnrollment(db, cohortId, fields);
  },
});

export const deleteEnrollmentOperation = defineOperation({
  name: "enrollment.delete",
  description: "Removes a student from a cohort.",
  kind: "write",
  input: enrollmentRef,
  output: enrollmentRef,
  handler: (db, { id }) => {
    if (!deleteEnrollment(db, id))
      throw new OperationError("not_found", "Enrollment not found.");
    return { id };
  },
});

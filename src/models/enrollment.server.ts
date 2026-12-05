import type { Enrollment, EnrollmentFields } from "../contracts/enrollment";
import type { Database, EnrollmentRow } from "../lib/database.server";

const present = (row: EnrollmentRow): Enrollment => ({ ...row });

/* A cohort's students, in the order they enrolled. */
export function listEnrollments(db: Database, cohortId: string): Enrollment[] {
  return db
    .read()
    .enrollments.filter((enrollment) => enrollment.cohortId === cohortId)
    .toSorted((a, b) => a.enrolledAt.localeCompare(b.enrolledAt))
    .map(present);
}

export function findEnrollmentByEmail(
  db: Database,
  cohortId: string,
  studentEmail: string,
): Enrollment | null {
  const row = db
    .read()
    .enrollments.find(
      (enrollment) =>
        enrollment.cohortId === cohortId &&
        enrollment.studentEmail === studentEmail,
    );
  return row ? present(row) : null;
}

export function createEnrollment(
  db: Database,
  cohortId: string,
  fields: EnrollmentFields,
): Enrollment {
  return db.write((data) => {
    const row: EnrollmentRow = {
      id: db.newId(),
      cohortId,
      studentName: fields.studentName,
      studentEmail: fields.studentEmail,
      enrolledAt: db.now().toISOString(),
    };
    data.enrollments.push(row);
    return present(row);
  });
}

/* True when a row was removed. */
export function deleteEnrollment(db: Database, id: string): boolean {
  return db.write((data) => {
    const index = data.enrollments.findIndex(
      (enrollment) => enrollment.id === id,
    );
    if (index < 0) return false;
    data.enrollments.splice(index, 1);
    return true;
  });
}

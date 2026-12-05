import type { Cohort, CohortFields } from "../contracts/cohort";
import type { CohortRow, Data, Database } from "../lib/database.server";

/* Models read and change rows. They hold no rules about who may do what. */

function present(row: CohortRow, data: Data): Cohort {
  return {
    id: row.id,
    name: row.name,
    startDate: row.startDate,
    enrollmentCount: data.enrollments.filter(
      (enrollment) => enrollment.cohortId === row.id,
    ).length,
  };
}

/* Every cohort, the earliest start date first. */
export function listCohorts(db: Database): Cohort[] {
  const data = db.read();
  return data.cohorts
    .toSorted(
      (a, b) =>
        a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name),
    )
    .map((row) => present(row, data));
}

export function findCohort(db: Database, id: string): Cohort | null {
  const data = db.read();
  const row = data.cohorts.find((cohort) => cohort.id === id);
  return row ? present(row, data) : null;
}

export function createCohort(db: Database, fields: CohortFields): Cohort {
  return db.write((data) => {
    const row: CohortRow = {
      id: db.newId(),
      name: fields.name,
      startDate: fields.startDate,
      createdAt: db.now().toISOString(),
    };
    data.cohorts.push(row);
    return present(row, data);
  });
}

import { createMemoryDatabase } from "../src/lib/database.server";

/* A database in memory with the sample data, ids that count up and a fixed clock. */
export function testDatabase() {
  let next = 0;
  return createMemoryDatabase({
    newId: () => `00000000-0000-4000-8000-${String(++next).padStart(12, "0")}`,
    now: () => new Date("2027-01-01T12:00:00.000Z"),
  });
}

export const sampleCohortA = "0c1f5a52-3b0e-4d0a-9a4e-000000000001";
export const sampleCohortB = "0c1f5a52-3b0e-4d0a-9a4e-000000000002";
export const missingId = "ffffffff-ffff-4fff-8fff-ffffffffffff";

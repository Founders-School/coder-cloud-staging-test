import type { z } from "zod";
import {
  createCohortOperation,
  getCohortOperation,
  listCohortsOperation,
} from "./cohorts";
import type { AnyOperation } from "./define";
import {
  createEnrollmentOperation,
  deleteEnrollmentOperation,
  listEnrollmentsOperation,
} from "./enrollments";

/* Every operation, by name. A new operation is added here and nowhere else. */
export const operations = {
  [listCohortsOperation.name]: listCohortsOperation,
  [getCohortOperation.name]: getCohortOperation,
  [createCohortOperation.name]: createCohortOperation,
  [listEnrollmentsOperation.name]: listEnrollmentsOperation,
  [createEnrollmentOperation.name]: createEnrollmentOperation,
  [deleteEnrollmentOperation.name]: deleteEnrollmentOperation,
} as const satisfies Record<string, AnyOperation>;

export type OperationName = keyof typeof operations;
export type ReadName = {
  [N in OperationName]: (typeof operations)[N]["kind"] extends "read"
    ? N
    : never;
}[OperationName];
export type InputOf<N extends OperationName> = z.input<
  (typeof operations)[N]["input"]
>;
export type OutputOf<N extends OperationName> = z.output<
  (typeof operations)[N]["output"]
>;

export function isOperationName(name: string): name is OperationName {
  return Object.hasOwn(operations, name);
}

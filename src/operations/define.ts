import type { z } from "zod";
import type { Database } from "../lib/database.server";

/*
  An operation describes one use case: a name, input and output schemas and a
  handler. Page loaders (through the server functions in web.ts) and the REST
  API (src/resources/http.server.ts) both run it through dispatch() below, so
  the same rules apply whichever way a request arrives.

  This sample has no sign-in, so an operation carries no permission check.
*/

export type OperationErrorCode = "invalid" | "not_found" | "conflict";

/*
  Messages for one input, by field. The key is the field's dotted path
  ("name", "studentEmail"). A problem with the input as a whole is under "form".
*/
export type FieldErrors = Record<string, string[]>;

/** A refusal with a reason a person can read. Anything else thrown is a fault. */
export class OperationError extends Error {
  constructor(
    public code: OperationErrorCode,
    message: string,
    public fields?: FieldErrors,
  ) {
    super(message);
  }
}

/** The record, or a not found refusal. Models return null for a missing record. */
export function found<T>(
  value: T | null | undefined,
  message = "Not found.",
): T {
  if (value === null || value === undefined)
    throw new OperationError("not_found", message);
  return value;
}

/* A read changes nothing and may be called from a page loader. */
export type OperationKind = "read" | "write";

export type Operation<
  I extends z.ZodType,
  O extends z.ZodType,
  N extends string = string,
  K extends OperationKind = OperationKind,
> = {
  /* Stable and dot-namespaced: "cohort.create". */
  name: N;
  /* One sentence, written for a person reading the code or the API. */
  description: string;
  kind: K;
  input: I;
  output: O;
  handler: (db: Database, input: z.output<I>) => z.input<O>;
};

// biome-ignore lint/suspicious/noExplicitAny: a registry holds operations of every shape.
export type AnyOperation = Operation<any, any>;

export function defineOperation<
  const N extends string,
  I extends z.ZodType,
  O extends z.ZodType,
  const K extends OperationKind,
>(operation: Operation<I, O, N, K>): Operation<I, O, N, K> {
  if (!/^[a-z][A-Za-z]*(\.[a-z][A-Za-z]*)+$/.test(operation.name))
    throw new Error(`"${operation.name}" is not a valid operation name.`);
  return operation;
}

/** The input's problems by field. An issue with the whole input goes under "form". */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key =
      issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    fields[key] = [...(fields[key] ?? []), issue.message];
  }
  return fields;
}

/**
 * Runs one operation. The only way in.
 *
 *   1. The input is checked against the operation's schema. A failure is
 *      "invalid", with the messages by field.
 *   2. The handler runs.
 *   3. The output is checked against the operation's schema.
 */
export function dispatch<I extends z.ZodType, O extends z.ZodType>(
  db: Database,
  operation: Operation<I, O>,
  rawInput: unknown,
): z.output<O> {
  const input = operation.input.safeParse(rawInput);
  if (!input.success) {
    const fields = fieldErrors(input.error);
    const keys = Object.keys(fields);
    const message =
      keys.length === 1 && keys[0] === "form"
        ? (fields.form?.[0] ?? "Check the input.")
        : "Check the highlighted fields.";
    throw new OperationError("invalid", message, fields);
  }
  return operation.output.parse(operation.handler(db, input.data));
}

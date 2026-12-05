import { type Database, database } from "../lib/database.server";
import { type AnyOperation, dispatch, OperationError } from "./define";
import { isOperationName, operations } from "./registry";

/*
  The server side of the web surface: runs an operation by name against the
  app's database. Reads are what a page loader may ask for; a write sent to
  webQuery is refused, so a GET can never change data.
*/
export function webQuery(
  name: string,
  input: unknown,
  db: Database = database(),
) {
  if (!isOperationName(name) || operations[name].kind !== "read")
    throw new OperationError("not_found", `Unknown read operation: ${name}.`);
  return run(db, operations[name], input);
}

export function webCommand(
  name: string,
  input: unknown,
  db: Database = database(),
) {
  if (!isOperationName(name))
    throw new OperationError("not_found", `Unknown operation: ${name}.`);
  return run(db, operations[name], input);
}

/* The answer's shape depends on the name, which is only known at run time. */
function run(db: Database, operation: AnyOperation, input: unknown): unknown {
  return dispatch(db, operation, input);
}

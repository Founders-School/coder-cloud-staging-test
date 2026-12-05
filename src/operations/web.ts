import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { InputOf, OutputOf, ReadName } from "./registry";

/*
  The web surface, browser side. Pages call read operations by name:

    const cohorts = await query("cohort.list");
    const cohort = await queryOr404("cohort.get", { id });

  Writes go through the REST endpoints and `api` (src/resources/client.ts).
  Reads are typed from the registry through type-only imports, and the server
  code is loaded inside the handlers, so none of it reaches the browser.
*/

const call = z.object({ name: z.string().max(100), input: z.unknown() });

/* The input argument: optional when an empty object is a valid input. */
type InputArgs<N extends ReadName> =
  Record<never, never> extends InputOf<N>
    ? [input?: InputOf<N>]
    : [input: InputOf<N>];

/* The dispatcher's answer is JSON. This says so to the server function types. */
type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const queryFn = createServerFn({ method: "GET" })
  .validator(call)
  .handler(async ({ data }) => {
    const { webQuery } = await import("./web.server");
    return webQuery(data.name, data.input) as Json;
  });

/* The same read, with a missing record as a value rather than an error. */
const findFn = createServerFn({ method: "GET" })
  .validator(call)
  .handler(async ({ data }) => {
    const { webQuery } = await import("./web.server");
    const { OperationError } = await import("./define");
    try {
      return {
        found: true as const,
        data: webQuery(data.name, data.input) as Json,
      };
    } catch (error) {
      if (
        error instanceof OperationError &&
        (error.code === "not_found" || error.code === "invalid")
      )
        return { found: false as const };
      throw error;
    }
  });

/** Runs a read operation and returns its data. Throws when it is refused. */
export async function query<N extends ReadName>(
  name: N,
  ...input: InputArgs<N>
): Promise<OutputOf<N>> {
  return (await queryFn({
    data: { name, input: input[0] ?? {} },
  })) as OutputOf<N>;
}

/**
 * A read for a page loader that shows one record. A missing record (or an id
 * that is not an id at all) becomes TanStack's notFound(), so the page shows
 * "Page not found".
 */
export async function queryOr404<N extends ReadName>(
  name: N,
  ...input: InputArgs<N>
): Promise<OutputOf<N>> {
  const result = await findFn({ data: { name, input: input[0] ?? {} } });
  if (!result.found) throw notFound();
  return result.data as OutputOf<N>;
}

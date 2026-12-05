import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { seedData } from "./seed";

/*
  The data layer: two tables kept as one JSON document. There is no database
  server to install or connect to, so a new checkout runs with no setup.

  The dev server keeps the document in .data/store.json (ignored by Git) and
  the tests keep it in memory. Models (src/models) are the only code that
  reads or changes rows.
*/

export type CohortRow = {
  id: string;
  name: string;
  /* A calendar date, "2027-01-11". */
  startDate: string;
  createdAt: string;
};

export type EnrollmentRow = {
  id: string;
  cohortId: string;
  studentName: string;
  studentEmail: string;
  enrolledAt: string;
};

export type Data = { cohorts: CohortRow[]; enrollments: EnrollmentRow[] };

export type Database = {
  /* The current rows. Treat them as read-only. */
  read(): Data;
  /* Changes rows and saves them. A change that throws saves nothing. */
  write<T>(change: (data: Data) => T): T;
  newId(): string;
  now(): Date;
};

type Options = { data?: Data; newId?: () => string; now?: () => Date };

const defaults = {
  newId: () => crypto.randomUUID(),
  now: () => new Date(),
};

/* Rows held in memory, for tests. Starts from the sample data unless given rows. */
export function createMemoryDatabase(options: Options = {}): Database {
  let current = structuredClone(options.data ?? seedData());
  return {
    ...defaults,
    ...options,
    read: () => current,
    write(change) {
      const draft = structuredClone(current);
      const result = change(draft);
      current = draft;
      return result;
    },
  };
}

/*
  Rows held in a JSON file. The file is read on every call, so a row changed
  by hand or by another process shows on the next request. A missing file is
  written from the sample data.
*/
export function createFileDatabase(
  path: string,
  options: Omit<Options, "data"> = {},
): Database {
  function load(): Data {
    if (!existsSync(path)) save(seedData());
    return JSON.parse(readFileSync(path, "utf8")) as Data;
  }
  function save(data: Data) {
    mkdirSync(dirname(path), { recursive: true });
    const pending = `${path}.pending`;
    writeFileSync(pending, `${JSON.stringify(data, null, 2)}\n`);
    renameSync(pending, path);
  }
  return {
    ...defaults,
    ...options,
    read: load,
    write(change) {
      const draft = load();
      const result = change(draft);
      save(draft);
      return result;
    },
  };
}

/* Where the dev server keeps its rows. DATA_FILE moves it. */
export function dataFilePath(): string {
  return resolve(process.env.DATA_FILE || ".data/store.json");
}

let shared: Database | undefined;

/* The database the running app uses. */
export function database(): Database {
  shared ??= createFileDatabase(dataFilePath());
  return shared;
}

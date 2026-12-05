import { rmSync } from "node:fs";
import { dataFilePath } from "../src/lib/database.server";

/* Removes the local data file. The app writes the sample data again on its next request. */
const path = dataFilePath();
rmSync(path, { force: true });
console.log(`Removed ${path}. The sample data returns on the next request.`);

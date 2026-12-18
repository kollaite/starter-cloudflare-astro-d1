// Applies migrations/ to the local database. `npm run dev` runs this first.
import { localDatabaseId } from "../project.ts";
import { cf } from "./cf.ts";

cf(["d1", "migrations", "apply", localDatabaseId, "--local", "--quiet"]);

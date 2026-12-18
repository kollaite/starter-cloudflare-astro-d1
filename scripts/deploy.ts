// `npm run deploy`: builds, finds the database (creating it the first time), applies
// migrations/, then deploys. Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, or `npx cf auth login`.
import { databaseName } from "../project.ts";
import { cf } from "./cf.ts";

type Database = { uuid: string; name: string };

function findDatabase(): Database | undefined {
  const answer = JSON.parse(cf(["d1", "list", "--name", databaseName], { capture: true }));
  const databases: Database[] = Array.isArray(answer) ? answer : (answer.result ?? []);
  return databases.find((database) => database.name === databaseName);
}

function createDatabase(): Database {
  console.log(`Creating the D1 database ${databaseName}`);
  const answer = JSON.parse(cf(["d1", "create", "--name", databaseName], { capture: true }));
  return answer.result ?? answer;
}

const { uuid } = findDatabase() ?? createDatabase();
if (!uuid) throw new Error(`Cloudflare didn't return an id for ${databaseName}`);
const env = { D1_DATABASE_ID: uuid };

// Build first, so a broken build never reaches the database.
cf(["build"], { env });
cf(["d1", "migrations", "apply", uuid]);
cf(["deploy", "--prebuilt"], { env });

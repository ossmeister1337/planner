// Loads the demo trip (db/seed.sql). Usage: DATABASE_URL=... npm run db:seed
import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
client.on("notice", (n) => console.log(n.message));
await client.connect();
try {
  await client.query(await readFile(new URL("../db/seed.sql", import.meta.url), "utf8"));
} finally {
  await client.end();
}

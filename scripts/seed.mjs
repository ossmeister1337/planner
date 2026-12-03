// Loads the demo trip (db/seed.sql).
//
//   DATABASE_URL=... npm run db:seed
//   DATABASE_URL=... DEMO_PASSWORD=... npm run db:seed   # also creates/updates the
//                                                        # 'tripline-demo' account that owns the trip
//                                                        # (used by `npm run screenshots`)
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import pg from "pg";

const DEMO_USERNAME = "tripline-demo";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const scrypt = promisify(scryptCb);
async function hashPassword(password) {
  // Same format as lib/auth/password.ts
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return ["scrypt", 16384, 8, 1, salt.toString("base64"), hash.toString("base64")].join("$");
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
client.on("notice", (n) => console.log(n.message));
await client.connect();
try {
  const password = process.env.DEMO_PASSWORD;
  if (password) {
    if (password.length < 12) throw new Error("DEMO_PASSWORD must be at least 12 characters.");
    const hash = await hashPassword(password);
    const { rowCount } = await client.query("update users set password_hash = $2 where lower(username) = $1", [DEMO_USERNAME, hash]);
    if (!rowCount) {
      await client.query("insert into users (username, password_hash, display_name) values ($1, $2, $3)", [DEMO_USERNAME, hash, "Tripline demo"]);
    }
    console.log(`Demo account '${DEMO_USERNAME}' is ready.`);
  }
  await client.query(await readFile(new URL("../db/seed.sql", import.meta.url), "utf8"));
} finally {
  await client.end();
}

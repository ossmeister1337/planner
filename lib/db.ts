import "server-only";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";

// Return DATE / TIMESTAMP values as strings (no timezone shifts) and NUMERIC as numbers.
types.setTypeParser(1082, (v) => v); // date
types.setTypeParser(1114, (v) => v); // timestamp
types.setTypeParser(1184, (v) => v); // timestamptz
types.setTypeParser(1700, (v) => parseFloat(v)); // numeric

const globalForPg = globalThis as unknown as { tripPool?: Pool };

export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

function pool(): Pool {
  if (!globalForPg.tripPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL must be set.");
    globalForPg.tripPool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 30_000 });
  }
  return globalForPg.tripPool;
}

type Queryable = Pick<PoolClient, "query">;

/** Run a parameterised query and return all rows. Never interpolate user input into `text`. */
export async function query<T extends QueryResultRow>(text: string, params: unknown[] = [], db?: Queryable): Promise<T[]> {
  const result = await (db ?? pool()).query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow>(text: string, params: unknown[] = [], db?: Queryable): Promise<T | null> {
  return (await query<T>(text, params, db))[0] ?? null;
}

/** Run `fn` inside a transaction. */
export async function transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Postgres unique-violation error code. */
export const isUniqueViolation = (err: unknown) => (err as { code?: string })?.code === "23505";

import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { schema } from "./schema";

/**
 * One shared connection pool. In development Next.js reloads modules often,
 * so the pool is kept on globalThis to avoid opening new connections each time.
 */
const globalForDb = globalThis as unknown as { agrohelpPool?: Pool };

function makePool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return new Pool({
    connectionString: url,
    max: 5,
    // Hosted Postgres (e.g. Neon) needs SSL; local Postgres usually does not.
    ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: true },
  });
}

const pool = globalForDb.agrohelpPool ?? makePool();
if (pool && process.env.NODE_ENV !== "production") globalForDb.agrohelpPool = pool;

export const db = pool ? drizzle(pool, { schema }) : null;
export type Db = NonNullable<typeof db>;

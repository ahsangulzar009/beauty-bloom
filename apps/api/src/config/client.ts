import { Pool, type PoolClient } from "pg";
import type { ExtractTablesWithRelations} from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT, PgTransaction } from "drizzle-orm/pg-core";

import * as schema from "../db/schema/index.js";
import { env } from "@/config/env.js";

export type Schema = typeof schema;
export type Database = PgDatabase<PgQueryResultHKT, Schema>;
export type Transaction = PgTransaction<PgQueryResultHKT, Schema, ExtractTablesWithRelations<Schema>>;

const dropped = (err: Error) => {
  console.error("[DB] Connection dropped:", err.message);
};

export const pool = new Pool({
  connectionString: env.databaseUrl,
  connectionTimeoutMillis: 10_000,
  idleTimeoutMillis: 5 * 60_000,
  max: 20,
  allowExitOnIdle: true,
});

pool.on("error", dropped);
pool.on("connect", (client: PoolClient) => client.on("error", dropped));

export const db = drizzle({ client: pool, schema, casing: "snake_case" }) as unknown as Database;
export const closePool = () => pool.end();
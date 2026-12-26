import { sql } from "drizzle-orm";
import { closePool, db } from "./client.js";

const RETRY_MS = 5_000;
const MAX_RETRY_MS = 30_000;
const MAX_WAIT_MS = 30_000;

let firstConnect: Promise<void> | null = null;

async function connectPostgres(): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  let delay = RETRY_MS;

  for (; ;) {
    try {
      await db.execute(sql`select 1`);
      console.log("Postgres connected");
      return;
    } catch {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        console.error("Postgres connection failed");
        process.exit(1);
      }

      const wait = Math.min(delay, remaining);
      console.error(`Postgres not reachable, retrying in ${Math.round(wait / 1000)}s`);
      await new Promise((resolve) => setTimeout(resolve, wait));
      delay = Math.min(delay * 2, MAX_RETRY_MS);
    }
  }
}

export function connectDatabase(): Promise<void> {
  firstConnect ??= connectPostgres();
  return firstConnect;
}

export async function checkDatabase(): Promise<"connected" | "disconnected"> {
  try {
    await db.execute(sql`select 1`);
    return "connected";
  } catch {
    return "disconnected";
  }
}

export async function closeDatabase(): Promise<void> {
  await closePool().catch(() => undefined);
}
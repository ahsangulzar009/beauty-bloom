import { AsyncLocalStorage } from "node:async_hooks";
import type { Request, Response, NextFunction } from "express"

interface RequestTiming {
  startedAt: bigint;
  dbNs: bigint;
  queries: number
  active: number;
  windowStart: bigint
}

const store = new AsyncLocalStorage<RequestTiming>()

const msFrom = (ns: bigint) => Number(ns) / 1_000_000;

export function timingMiddleware(req: Request, res: Response, next: NextFunction) {
  const timing: RequestTiming = { startedAt: process.hrtime.bigint(), dbNs: 0n, queries: 0, active: 0, windowStart: 0n }

  const stamp = () => {
    if (res.headersSent) return;
    const totalMs = msFrom(process.hrtime.bigint() - timing.startedAt)
    const dbMs = msFrom(timing.dbNs)
    const appMs = Math.max(0, totalMs - dbMs)
    res.setHeader(
      "Server-Timing",
      `db;dur=${dbMs.toFixed(1)};desc="${timing.queries}", app:dur=${appMs.toFixed(1)}, total;dur=${totalMs.toFixed(1)}`
    );
    res.setHeader("X-Response-Time", `${totalMs.toFixed(1)}ms`);
    res.setHeader("X-Db-Queries", String(timing.queries))
  }

  const originalSend = res.send.bind(res)
  res.send = (body?: unknown) => {
    stamp();
    return originalSend(body)
  }

  const originalEnd = res.end.bind(res)
  res.end = ((...args: Parameters<typeof res.end>) => {
    stamp()
    return originalEnd(...args)
  }) as typeof originalEnd

  store.run(timing, next)

}

const inFlight = new WeakSet<object>()
function begin(self: object) {
  const timing = store.getStore();
  if (!timing || inFlight.has(self)) return;
  inFlight.add(self)

  if (timing.active === 0) timing.windowStart = process.hrtime.bigint();
  timing.active += 1
}

function finish(self: object) {
  const timing = store.getStore()
  if (!timing || !inFlight.has(self)) return;
  inFlight.delete(self)
  timing.queries += 1
  timing.active = Math.max(0, timing.active - 1)
  if (timing.active === 0) timing.dbNs += process.hrtime.bigint() - timing.windowStart
}

export async function trackQuery<T>(work: PromiseLike<T>): Promise<T> {
  const token = {}
  begin(token)
  try {
    return await work
  } finally {
    finish(token)
  }
}
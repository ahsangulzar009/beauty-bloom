import { AsyncLocalStorage } from "node:async_hooks";
import type { Request, Response, NextFunction } from "express"

interface RequestTiming {
  startedAt: bigint;
  dbNs: bigint;
  queries: number
}

const store = new AsyncLocalStorage<RequestTiming>()

const msFrom = (ns: bigint) => Number(ns) / 1_000_000;

export function timingMiddleware(req: Request, res: Response, next: NextFunction) {
  const timing: RequestTiming = { startedAt: process.hrtime.bigint(), dbNs: 0n, queries: 0 }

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
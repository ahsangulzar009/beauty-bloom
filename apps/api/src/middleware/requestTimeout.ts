import type { Request, Response, NextFunction } from "express";

const DEFAULT_TIMEOUT_MS = 30_000;

export function requestTimeout(ms = DEFAULT_TIMEOUT_MS) {
  return (req: Request, res: Response, next: NextFunction) => {
    res.setTimeout(ms, () => {
      if (res.headersSent) return;
      res.status(503).json({
        success: false,
        code: "timeout",
        message: `The request took longer than ${Math.round(ms / 1000)} s and was stopped.`,
        path: req.originalUrl,
      });
    });
    next();
  };
}
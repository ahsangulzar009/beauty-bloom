import { env } from "@/config/env.js";
import { API_FEATURES, API_VERSION } from "@/config/features.js";
import type { NextFunction, Request, Response } from "express";
import { requestIdOf } from "./requestId.js";

type CustomError = Error & {
  status?: number;
  statusCode?: number;
  type?: string
}


export function errorHandler(err: CustomError, req: Request, res: Response, _next: NextFunction) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : (err.statusCode ?? err.status ?? 500)
  let message = err.message || "Something went wrong"
  let code = "error"
  let hint: string | undefined = undefined

  if (err.type === "entity.parse.failed") {
    statusCode = 400
    code = "bad_json"
    message = "The request body is not valid JSON"
  } else if (err.type === "entity.too.large") {
    statusCode = 413
    code = "too_large"
    message = "The request body is too large (limit 2 MB)"
  } else if (statusCode === 500) {
    code = "server_error"
  } else if (statusCode === 401) {
    code = "unauthorized"
  } else if (statusCode === 403) {
    code = "forbidden"
  } else if (statusCode === 404) {
    code = "not_error"
    hint = `This API is build ${API_VERSION}; a client expecting a newer route needs the API restarted.`
  } else if (statusCode === 400) {
    code = "bad_request"
  } else if (statusCode === 409) {
    code = "conflict"
  } else if (statusCode === 429) {
    code = "rate_limited"
  }

  const requestId = requestIdOf(res);
  if (statusCode >= 500) {
    console.error(`[api] ${req.method} ${req.originalUrl} -> ${statusCode}:`, err)
    if (statusCode === 500 && env.isProduction) {
      message = `Something went wrong on our side. The team has been notified - Quote request ${requestId}`
    }
  }

  if (res.headersSent) return;

  res.status(statusCode).json({
    success: false,
    code,
    message,
    path: req.originalUrl,
    ...(requestId ? { requestId } : {}),
    ...(hint ? { hint } : {}),
    ...(!env.isProduction ? { stack: err.stack } : {})
  })

}


export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    code: "not_found",
    message: `No route for ${req.method} ${req.originalUrl}`,
    path: req.originalUrl,
    requestId: requestIdOf(res),
    hint: `This API is build ${API_VERSION}. If a client expects a route this build does not serve, restart the API after pulling.`,
    version: API_VERSION,
    features: API_FEATURES
  })
}
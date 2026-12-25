import { env } from "@/config/env.js";
import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";

const KEY_HEADER = "x-bloom-booth-internal"
const CLIENT_IP_HEADER = "x-bloom-booth-client-ip"


export function isTrustedFrontend(req: Request): boolean {
  const key = env.internalApiKey?.trim()
  const expected = key && key.length >= 16 ? Buffer.from(key) : null
  
  const sent = req.get(KEY_HEADER)
  if (!expected || !sent) return false
  const given = Buffer.from(sent)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export function forwardedlientIp(req: Request): string | null {
  if (!isTrustedFrontend(req)) return null
  const ip = req.get(CLIENT_IP_HEADER)?.split(",")[0]?.trim()
  return ip ? ip.slice(0, 64) : null
}

export function limiterKey(req: Request): string {
  return ipKeyGenerator(forwardedlientIp(req) ?? req.ip ?? req.socket.remoteAddress ?? "unkown")
}
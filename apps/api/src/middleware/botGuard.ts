import { isTrustedFrontend } from "@/utils/trustedFrontend.js";
import type { NextFunction, Request, Response } from "express";


export const BLOCKED_BOTS = [
  "GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot", "Bytespider",
  "Amazonbot",
  "PerplexityBot", "meta-externalagent", "meta-externalfetcher", "FacebookBot", "Diffbot",
  "cohere-ai",
  "cohere-training-data-crawler", "YouBot", "ImagesiftBot", "Timpibot", "omgili", "Kangaroo Bot", "PanguBot",
  "Webzio-Extended", "AI2Bot", "Ai2Bot-Dolma", "img2dataset", "Scrapy",
  "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "BLEXBot", "DataForSeoBot", "serpstatbot",
  "Barkrowler",
  "PetalBot", "ZoominfoBot", "magpie-crawler", "SeekportBot", "MegaIndex",
] as const;

const PATTERN = new RegExp(
  BLOCKED_BOTS.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
  "i"
);

export function isBlockedBot(userAgent: string | undefined): boolean {
  return Boolean(userAgent) && PATTERN.test(userAgent ?? "");
}

export function botGuard(req: Request, res:Response, next:NextFunction): void{
  if(!isBlockedBot(req.get("user-agent")) || isTrustedFrontend(req)){
    next()
    return;
  }

  res.status(403).json({
    success: false,
    code: "bot_blocked",
    message: "Automated crawling of this API is not permitted.",
    path: req.originalUrl
  })
}
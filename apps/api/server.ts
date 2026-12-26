import express from "express"
import { env } from "./src/config/env.js";
import { API_FEATURES, API_VERSION } from "@/config/features.js";
import { errorHandler, notFoundHandler } from "@/middleware/errorMiddleware.js";
import { requestId } from "@/middleware/requestId.js";
import { timingMiddleware } from "@/middleware/timing.js";
import helmet from "helmet";
import compression from "compression";
import cors from "cors"
import hpp from "hpp";
import { rateLimit } from "express-rate-limit";
import { isTrustedFrontend, limiterKey } from "@/utils/trustedFrontend.js";
import { botGuard } from "@/middleware/botGuard.js";
import { checkDatabase, closeDatabase, connectDatabase } from "@/config/database.js";
import { requestTimeout } from "@/middleware/requestTimeout.js";

const app = express()

app.set("trust proxy", 1)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "cdnjs.cloudflare.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "cdnjs.cloudflare.com", "fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "res.cloudinary.com", "ik.imagekit.io", "validator.swagger.io", "lh3.googleusercontent.com"],
      fontSrc: ["'self'", "fonts.gstatic.com", "cdnjs.cloudflare.com"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }))
app.use(compression())

const allowedOrigins = [
  env.adminUrl,
  env.clientUrl,
  env.prodAdminUrl,
  env.prodClientUrl,
].filter(Boolean) as string[]

app.use(
  cors({
    origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
      if (!origin) return callback(null, true)
      if (env.nodeEnv === "development") return callback(null, true)
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true)
      } else {
        console.warn(`[CORS] Origin not explicitly allowed: ${origin}`)
        callback(null, false)
      }
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"]
  })
)

app.use(express.json({ limit: "2mb" }))
app.use(express.urlencoded({ limit: '2mb', extended: true }))

app.use(requestId)
app.use("/api", botGuard)
app.use("/api", timingMiddleware)
app.use(requestTimeout())
app.use(hpp())

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 2000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "rate_limited",
    message: "Too many requests from this address. Wait a few mintues and try again."
  },
  keyGenerator: limiterKey,
  skip: (req) => {
    const ip = req.ip || req.socket.remoteAddress || ""
    return (
      ip === "127.0.0.1" ||
      ip === "::1" ||
      ip === "::ffff:127.0.0.1" ||
      env.nodeEnv === "development" ||
      isTrustedFrontend(req)
    )
  }
})
app.use("/api", apiLimiter)

app.get("/api/health", async (_req: express.Request, res: express.Response) => {
  const db = await checkDatabase();
  const ok = db === "connected";

  res.status(ok ? 200 : 503).json({
    ok,
    status: ok ? "healthy" : "degraded",
    db,
    version: API_VERSION,
    features: API_FEATURES,
    uptime: Math.round(process.uptime()),
    environment: env.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

app.use("/api", notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT
const server = app.listen(PORT, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${PORT} (build ${API_VERSION})`)
   void connectDatabase();
})
async function shutdown() {
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown); 
process.on("SIGTERM", shutdown);

export default app
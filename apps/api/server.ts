import express from "express"
import { env } from "./src/config/env.js";
import { API_FEATURES, API_VERSION } from "@/config/features.js";
import { errorHandler, notFoundHandler } from "@/middleware/errorMiddleware.js";
import { requestId } from "@/middleware/requestId.js";
import { timingMiddleware } from "@/middleware/timing.js";

const app = express()

app.use(express.json({ limit: "2mb" }))
app.use(express.urlencoded({ limit: '2mb', extended: true }))

app.use(requestId)
app.use("/api", timingMiddleware)

app.get("/api/health", (_req: express.Request, res: express.Response) => {
  res.status(200).json({
    ok: true,
    status: "healthy",
    version: API_VERSION,
    features: API_FEATURES,
    uptime: Math.round(process.uptime()),
    environment: env.nodeEnv,
    timestamp: new Date().toISOString()
  })
})

app.use("/api", notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT
app.listen(PORT, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${PORT} (build ${API_VERSION})`)
})

export default app
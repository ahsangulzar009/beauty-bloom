import express from "express"
import { env } from "./src/config/env.js";
import { API_FEATURES, API_VERSION } from "@/config/features.js";

const app = express()

app.get("/api/health", (_req: express.Request, res: express.Response)=>{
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


const PORT = process.env.PORT
app.listen(PORT, ()=>{
  console.log(`Server running in ${env.nodeEnv} mode on port ${PORT} (build ${API_VERSION})`)
})

export default app
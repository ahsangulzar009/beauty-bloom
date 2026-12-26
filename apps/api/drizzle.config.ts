import {defineConfig} from "drizzle-kit"

export default defineConfig({
  dialect: "postgresql",
  schema:"./db/src/schema/index.ts",
  out:"./db/src/migrations",
  casing: "snake_case",
  strict: true,
  verbose: true
})
import type { Config } from "drizzle-kit"

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle/generated",
  dialect: "postgresql",
} satisfies Config

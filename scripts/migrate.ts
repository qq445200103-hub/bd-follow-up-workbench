import fs from "node:fs/promises"
import path from "node:path"
import { loadEnvConfig } from "@next/env"

async function main() {
  loadEnvConfig(process.cwd())
  const { createMigrationClient } = await import("../lib/db")
  const client = await createMigrationClient()
  try {
    const migrationDir = path.join(process.cwd(), "drizzle")
    const files = (await fs.readdir(migrationDir)).filter((file) => file.endsWith(".sql")).sort()
    await client.exec("CREATE TABLE IF NOT EXISTS xiaowu_schema_migrations (name text PRIMARY KEY, applied_at text NOT NULL)")
    for (const file of files) {
      const result = await client.query<{ name: string }>("SELECT name FROM xiaowu_schema_migrations WHERE name = $1", [file])
      if (result.rows.length) {
        console.log(`Migration ${file} already applied`)
        continue
      }
      await client.exec("BEGIN")
      try {
        await client.exec(await fs.readFile(path.join(migrationDir, file), "utf8"))
        await client.query("INSERT INTO xiaowu_schema_migrations (name, applied_at) VALUES ($1, $2)", [file, new Date().toISOString()])
        await client.exec("COMMIT")
        console.log(`Migration ${file} applied`)
      } catch (error) {
        await client.exec("ROLLBACK")
        throw error
      }
    }
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Migration failed")
  process.exitCode = 1
})

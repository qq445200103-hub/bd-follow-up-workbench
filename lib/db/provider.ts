export type DatabaseProvider = "pglite" | "postgres"

export function resolveDatabaseProvider(environment: Record<string, string | undefined> = process.env): DatabaseProvider {
  const configured = environment.DATABASE_PROVIDER?.trim().toLowerCase()
  if (configured && configured !== "pglite" && configured !== "postgres") {
    throw new Error("DATABASE_PROVIDER 必须是 pglite 或 postgres")
  }
  const provider = (configured || (environment.DATABASE_URL ? "postgres" : "pglite")) as DatabaseProvider
  if (provider === "postgres" && !environment.DATABASE_URL) throw new Error("PostgreSQL 模式缺少 DATABASE_URL")
  return provider
}

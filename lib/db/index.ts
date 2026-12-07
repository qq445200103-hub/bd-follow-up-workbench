import path from "node:path"
import fs from "node:fs"
import { PGlite } from "@electric-sql/pglite"
import { Pool, type PoolClient } from "pg"
import { drizzle as drizzlePglite } from "drizzle-orm/pglite"
import { drizzle as drizzlePostgres } from "drizzle-orm/node-postgres"
import * as schema from "./schema"
import { resolveDatabaseProvider } from "./provider"

const createLocalDatabase = (databaseClient: PGlite) => drizzlePglite(databaseClient, { schema })
type Database = ReturnType<typeof createLocalDatabase>

const globalForDb = globalThis as unknown as {
  xiaowuPglite?: PGlite
  xiaowuPool?: Pool
  xiaowuDatabase?: Database
}

function getLocalClient(): PGlite {
  if (globalForDb.xiaowuPglite) return globalForDb.xiaowuPglite
  const dataDir = process.env.PGLITE_DATA_DIR || path.join(process.cwd(), ".data", "xiaowu-bd")
  fs.mkdirSync(path.dirname(dataDir), { recursive: true })
  const databaseClient = new PGlite(dataDir)
  globalForDb.xiaowuPglite = databaseClient
  return databaseClient
}

function getPool(): Pool {
  if (globalForDb.xiaowuPool) return globalForDb.xiaowuPool
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("PostgreSQL 模式缺少 DATABASE_URL")
  const pool = new Pool({ connectionString, max: Number(process.env.PG_POOL_MAX || 5) })
  globalForDb.xiaowuPool = pool
  return pool
}

function getDatabase(): Database {
  if (globalForDb.xiaowuDatabase) return globalForDb.xiaowuDatabase
  const database = resolveDatabaseProvider() === "postgres"
    ? drizzlePostgres(getPool(), { schema }) as unknown as Database
    : createLocalDatabase(getLocalClient())
  globalForDb.xiaowuDatabase = database
  return database
}

function lazyProxy<T extends object>(getTarget: () => T): T {
  return new Proxy({} as T, {
    get(_target, property) {
      const target = getTarget()
      const value = Reflect.get(target, property, target)
      return typeof value === "function" ? value.bind(target) : value
    },
  })
}

// 构建阶段只导入模块时不连接数据库；首次查询时才创建对应客户端。
export const db = lazyProxy(getDatabase)
export { schema }

export type MigrationClient = {
  query<T>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
  exec(sql: string): Promise<void>
  close(): Promise<void>
}

export async function createMigrationClient(): Promise<MigrationClient> {
  if (resolveDatabaseProvider() === "postgres") {
    const pool = getPool()
    const connection: PoolClient = await pool.connect()
    return {
      async query<T>(sql: string, params: unknown[] = []) {
        const result = await connection.query(sql, params)
        return { rows: result.rows as T[] }
      },
      async exec(sql: string) { await connection.query(sql) },
      async close() {
        connection.release()
        await pool.end()
        delete globalForDb.xiaowuPool
      },
    }
  }

  const localClient = getLocalClient()
  return {
    query: (sql, params = []) => localClient.query(sql, params),
    async exec(sql: string) { await localClient.exec(sql) },
    async close() {
      await localClient.close()
      delete globalForDb.xiaowuPglite
    },
  }
}

export async function closeDatabase(): Promise<void> {
  if (globalForDb.xiaowuPglite) {
    await globalForDb.xiaowuPglite.close()
    delete globalForDb.xiaowuPglite
  }
  if (globalForDb.xiaowuPool) {
    await globalForDb.xiaowuPool.end()
    delete globalForDb.xiaowuPool
  }
  delete globalForDb.xiaowuDatabase
}

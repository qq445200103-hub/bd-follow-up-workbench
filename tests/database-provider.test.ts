import assert from "node:assert/strict"
import test from "node:test"
import { resolveDatabaseProvider } from "../lib/db/provider"

test("本地默认使用 PGlite，生产连接串启用 PostgreSQL", () => {
  assert.equal(resolveDatabaseProvider({}), "pglite")
  assert.equal(resolveDatabaseProvider({ DATABASE_URL: "postgresql://localhost/xiaowu_bd" }), "postgres")
  assert.equal(resolveDatabaseProvider({ DATABASE_PROVIDER: "postgres", DATABASE_URL: "postgresql://localhost/xiaowu_bd" }), "postgres")
})

test("PostgreSQL 模式必须提供连接串", () => {
  assert.throws(() => resolveDatabaseProvider({ DATABASE_PROVIDER: "postgres" }), /DATABASE_URL/)
  assert.throws(() => resolveDatabaseProvider({ DATABASE_PROVIDER: "unknown" }), /DATABASE_PROVIDER/)
})

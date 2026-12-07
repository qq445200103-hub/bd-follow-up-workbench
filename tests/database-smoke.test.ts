import assert from "node:assert/strict"
import fs from "node:fs/promises"
import path from "node:path"
import test from "node:test"
import { PGlite } from "@electric-sql/pglite"

test("数据库迁移、约束和达人关联数据可用", async () => {
  const client = new PGlite()
  const migrationDir = path.join(process.cwd(), "drizzle")
  const migrationFiles = (await fs.readdir(migrationDir)).filter((file) => file.endsWith(".sql")).sort()
  for (const migrationFile of migrationFiles) {
    await client.exec(await fs.readFile(path.join(migrationDir, migrationFile), "utf8"))
  }

  const now = new Date().toISOString()
  await client.query(
    `INSERT INTO products (id, merchant_name, brand, product_name, category, sale_price, commission_rate, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)`,
    ["product-test", "闪鲜猩球", "闪鲜猩球", "测试牛油果", "轻食", 7990, 2500, now],
  )
  await client.query(
    `INSERT INTO creators (id, name, douyin_id, status, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $5)`,
    ["creator-test", "测试达人", "test-creator", "interested", now],
  )
  await client.query(
    `INSERT INTO creator_product_matches (creator_id, product_id, fit_score, priority, reason, status, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $7)`,
    ["creator-test", "product-test", 92, 1, "轻食内容匹配", "suggested", now],
  )
  await client.query(
    `INSERT INTO interactions (id, creator_id, channel, direction, content, contacted_at, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $6)`,
    ["interaction-test", "creator-test", "douyin", "inbound", "愿意了解", now],
  )
  await client.query(
    `INSERT INTO tasks (id, creator_id, title, due_date, created_at)
     VALUES ($1, $2, $3, $4, $5)`,
    ["task-test", "creator-test", "明天跟进", "2026-10-04", now],
  )

  const result = await client.query<{ name: string; productName: string }>(
    `SELECT c.name, p.product_name AS "productName"
     FROM creators c
     JOIN creator_product_matches m ON m.creator_id = c.id
     JOIN products p ON p.id = m.product_id
     WHERE c.id = $1`,
    ["creator-test"],
  )
  assert.deepEqual(result.rows, [{ name: "测试达人", productName: "测试牛油果" }])

  await assert.rejects(
    client.query(
      `INSERT INTO creators (id, name, ai_fit_score, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $4)`,
      ["invalid-score", "异常达人", 101, now],
    ),
  )

  await client.query("DELETE FROM creators WHERE id = $1", ["creator-test"])
  const related = await client.query<{ interactions: number; tasks: number; matches: number }>(
    `SELECT
       (SELECT COUNT(*)::int FROM interactions WHERE creator_id = $1) AS interactions,
       (SELECT COUNT(*)::int FROM tasks WHERE creator_id = $1) AS tasks,
       (SELECT COUNT(*)::int FROM creator_product_matches WHERE creator_id = $1) AS matches`,
    ["creator-test"],
  )
  assert.deepEqual(related.rows, [{ interactions: 0, tasks: 0, matches: 0 }])
  await client.close()
})

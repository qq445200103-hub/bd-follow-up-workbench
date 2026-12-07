import { loadEnvConfig } from "@next/env"
import { products } from "../lib/db/schema"
import { PRODUCT_SEEDS } from "../lib/bd/product-seeds"

async function main() {
  loadEnvConfig(process.cwd())
  const { db, closeDatabase } = await import("../lib/db")
  try {
    const timestamp = new Date().toISOString()
    for (const product of PRODUCT_SEEDS) {
      await db.insert(products).values({ ...product, createdAt: timestamp, updatedAt: timestamp }).onConflictDoNothing()
    }
    console.log(`Seeded ${PRODUCT_SEEDS.length} products`)
  } finally {
    await closeDatabase()
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Seed failed")
  process.exitCode = 1
})

import assert from "node:assert/strict"
import test from "node:test"
import { BD_STAGES, BD_STAGE_LABELS, CREATOR_GRADES } from "../lib/bd/constants"
import { PRODUCT_SEEDS } from "../lib/bd/product-seeds"

test("BD 状态只有一份定义且中文标签完整", () => {
  assert.equal(new Set(BD_STAGES).size, 12)
  assert.deepEqual(Object.keys(BD_STAGE_LABELS), [...BD_STAGES])
  assert.deepEqual(CREATOR_GRADES, ["A", "B", "C", "unrated"])
})

test("首批产品覆盖两条业务线且佣金使用基点", () => {
  assert.equal(PRODUCT_SEEDS.length, 5)
  assert.deepEqual(new Set(PRODUCT_SEEDS.map((p) => p.merchantName)), new Set(["阿迪达斯抖音授权店铺", "闪鲜猩球"]))
  assert.equal(PRODUCT_SEEDS.find((p) => p.productName.includes("牛油果"))?.commissionRate, 2500)
  assert.equal(PRODUCT_SEEDS.filter((p) => p.brand === "阿迪达斯").every((p) => p.commissionRate === 2000), true)
})

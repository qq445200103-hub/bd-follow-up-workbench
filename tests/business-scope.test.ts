import assert from "node:assert/strict"
import test from "node:test"
import { creatorIdsInBusinessScope, parseBusinessScope, productInBusinessScope } from "../lib/bd/business-scope"
import { PRODUCT_SEEDS } from "../lib/bd/product-seeds"

test("默认业务范围是阿迪达斯，闪鲜猩球需主动选择", () => {
  assert.equal(parseBusinessScope(undefined), "adidas")
  assert.equal(parseBusinessScope("unexpected"), "adidas")
  assert.equal(parseBusinessScope("avocado"), "avocado")
  const avocado = PRODUCT_SEEDS.find((product) => product.merchantName === "闪鲜猩球")!
  assert.equal(avocado.status, "paused")
  assert.equal(productInBusinessScope(avocado, "adidas"), false)
  assert.equal(productInBusinessScope(avocado, "avocado"), true)
})

test("达人按匹配商品归入业务范围", () => {
  const products = [{ id: "a", merchantName: "阿迪达斯抖音授权店铺" }, { id: "v", merchantName: "闪鲜猩球" }]
  const matches = [{ creatorId: "creator-a", productId: "a" }, { creatorId: "creator-v", productId: "v" }]
  assert.deepEqual([...creatorIdsInBusinessScope(matches, products, "adidas")], ["creator-a"])
  assert.deepEqual([...creatorIdsInBusinessScope(matches, products, "avocado")], ["creator-v"])
})

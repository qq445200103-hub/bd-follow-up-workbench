import assert from "node:assert/strict"
import test from "node:test"
import { parseCreatorCsv } from "../lib/import/creator-csv"

test("CSV 逐行校验，不因一条错误丢弃整批", () => {
  const result = parseCreatorCsv(`creator_name,douyin_id,profile_url,category,followers,views_30d,gmv_30d_min,gmv_30d_max,video_product_count,live_product_count,showcase_product_count,contact_info,notes
小健身,fit001,https://douyin.com/user/fit001,健身,12000,300000,10000,30000,18,2,8,微信已加,优先护腕
,bad001,,美食,abc,,,,,,,,缺少名称
小轻食,food002,,轻食,8800,120000,5000,12000,9,5,12,,先私信`)

  assert.equal(result.rows.length, 2)
  assert.equal(result.errors.length, 1)
  assert.equal(result.errors[0].row, 3)
  assert.match(result.errors[0].message, /creator_name/)
  assert.equal(result.rows[0].followers, 12000)
})

test("CSV 批次内重复抖音号只保留第一条并报告", () => {
  const result = parseCreatorCsv(`creator_name,douyin_id
达人甲,same-id
达人乙,same-id`)
  assert.equal(result.rows.length, 1)
  assert.equal(result.errors.length, 1)
  assert.match(result.errors[0].message, /重复/)
})

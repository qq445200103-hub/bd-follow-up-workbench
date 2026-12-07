import assert from "node:assert/strict"
import test from "node:test"
import { calculateFunnel } from "../lib/bd/funnel"
import { nextFollowupSuggestion } from "../lib/bd/qualification"
import { buildOutreachMessage } from "../lib/bd/outreach-templates"

test("联系次数决定 3 天、7 天和暂停建议", () => {
  assert.deepEqual(nextFollowupSuggestion(0), { action: "contacted", days: 3 })
  assert.deepEqual(nextFollowupSuggestion(1), { action: "contacted", days: 7 })
  assert.deepEqual(nextFollowupSuggestion(2), { action: "paused", days: null })
})

test("阿迪达斯建联模板按达人销售方式生成对应内容", () => {
  const video = buildOutreachMessage("训练小王", "adidas-video")
  const live = buildOutreachMessage("运动主播", "adidas-live")
  assert.match(video, /训练内容/)
  assert.match(video, /健身手套、护腕和发带/)
  assert.match(live, /直播间的运动\/健身品类/)
  assert.match(video, /20%/)
  assert.match(video, /人工确认后发送/)
})

test("闪鲜猩球模板覆盖通用、减脂轻食和美食达人", () => {
  const general = buildOutreachMessage("健康达人", "avocado-general")
  const diet = buildOutreachMessage("减脂达人", "avocado-diet")
  const food = buildOutreachMessage("美食达人", "avocado-food")
  assert.match(general, /秘鲁树上熟即食牛油果/)
  assert.match(general, /6颗装，160–180g\/颗，到手价79\.9元，基础佣金25%，顺丰发货/)
  assert.match(diet, /早餐、沙拉、减脂餐/)
  assert.match(food, /开果、试吃和料理内容/)
  assert.match(general, /人工确认后发送/)
})

test("基础漏斗使用累计业务阶段并计算相邻转化率", () => {
  const result = calculateFunnel([
    "target", "contacted", "replied", "interested", "sample_sent", "scheduled", "published", "converted",
  ])
  assert.deepEqual(result.counts, {
    target: 8,
    contacted: 7,
    replied: 6,
    interested: 5,
    sampleSent: 4,
    scheduled: 3,
    published: 2,
    converted: 1,
  })
  assert.equal(result.rates.reply, 85.7)
  assert.equal(result.rates.interest, 83.3)
  assert.equal(result.rates.publish, 40)
  assert.equal(result.rates.convert, 50)
})

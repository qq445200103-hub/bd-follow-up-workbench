import assert from "node:assert/strict"
import test from "node:test"
import { classifyFollowup, isWithinNextDays } from "../lib/bd/followups"

const now = new Date("2026-10-02T04:00:00.000Z")

test("跟进任务按上海自然日分组", () => {
  assert.equal(classifyFollowup(new Date("2026-10-01T15:59:59.000Z"), now), "overdue")
  assert.equal(classifyFollowup(new Date("2026-10-02T08:00:00.000Z"), now), "today")
  assert.equal(classifyFollowup(new Date("2026-10-03T02:00:00.000Z"), now), "future")
})

test("今日工作台只突出未来三天的跟进", () => {
  assert.equal(isWithinNextDays(new Date("2026-10-05T02:00:00.000Z"), now, 3), true)
  assert.equal(isWithinNextDays(new Date("2026-10-06T02:00:00.000Z"), now, 3), false)
})

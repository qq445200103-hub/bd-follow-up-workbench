import assert from "node:assert/strict"
import test from "node:test"
import { createSessionToken, isSafeNextPath, verifySessionToken } from "../lib/auth/session"

test("登录会话可验证且篡改后失效", async () => {
  const secret = "test-secret-with-enough-entropy"
  const now = Date.UTC(2026, 9, 3)
  const token = await createSessionToken(secret, now)

  assert.equal(await verifySessionToken(token, secret, now + 1_000), true)
  assert.equal(await verifySessionToken(`${token}x`, secret, now + 1_000), false)
  assert.equal(await verifySessionToken(token, "another-secret", now + 1_000), false)
})

test("过期会话失效且登录后跳转只允许站内路径", async () => {
  const secret = "test-secret-with-enough-entropy"
  const now = Date.UTC(2026, 9, 3)
  const token = await createSessionToken(secret, now, 60)

  assert.equal(await verifySessionToken(token, secret, now + 61_000), false)
  assert.equal(isSafeNextPath("/creators?business=all"), true)
  assert.equal(isSafeNextPath("//example.com"), false)
  assert.equal(isSafeNextPath("https://example.com"), false)
})

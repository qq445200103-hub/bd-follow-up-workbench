export const SESSION_COOKIE_NAME = "xiaowu_bd_session"
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

const encoder = new TextEncoder()

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

async function signature(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  return bytesToBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value))))
}

function constantTimeTextEqual(left: string, right: string): boolean {
  const leftBytes = encoder.encode(left)
  const rightBytes = encoder.encode(right)
  const length = Math.max(leftBytes.length, rightBytes.length)
  let difference = leftBytes.length ^ rightBytes.length
  for (let index = 0; index < length; index++) difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0)
  return difference === 0
}

export async function createSessionToken(secret: string, now = Date.now(), maxAgeSeconds = SESSION_MAX_AGE_SECONDS): Promise<string> {
  const payload = `v1.${now + maxAgeSeconds * 1000}`
  return `${payload}.${await signature(payload, secret)}`
}

export async function verifySessionToken(token: string | undefined, secret: string, now = Date.now()): Promise<boolean> {
  if (!token) return false
  const parts = token.split(".")
  if (parts.length !== 3 || parts[0] !== "v1") return false
  const expiresAt = Number(parts[1])
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) return false
  const payload = `${parts[0]}.${parts[1]}`
  return constantTimeTextEqual(parts[2], await signature(payload, secret))
}

export async function passwordsMatch(input: string, expected: string): Promise<boolean> {
  const [inputDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ])
  return constantTimeTextEqual(bytesToBase64Url(new Uint8Array(inputDigest)), bytesToBase64Url(new Uint8Array(expectedDigest)))
}

export function resolveAuthSecret(environment: Record<string, string | undefined> = process.env): string | undefined {
  if (environment.AUTH_SECRET) return environment.AUTH_SECRET
  return environment.NODE_ENV === "production" ? undefined : environment.APP_PASSWORD
}

export function isSafeNextPath(value: string | undefined): value is string {
  return Boolean(value?.startsWith("/") && !value.startsWith("//"))
}

"use server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import {
  createSessionToken,
  isSafeNextPath,
  passwordsMatch,
  resolveAuthSecret,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session"

export async function login(password: string, nextPath?: string): Promise<{ error?: string } | void> {
  const expected = process.env.APP_PASSWORD
  if (!expected) {
    if (process.env.NODE_ENV === "production") return { error: "服务器登录保护尚未配置" }
    redirect(isSafeNextPath(nextPath) ? nextPath : "/")
  }
  const secret = resolveAuthSecret()
  if (!secret) return { error: "服务器登录保护尚未配置" }
  if (!await passwordsMatch(password, expected)) return { error: "密码不正确" }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, await createSessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    priority: "high",
  })
  redirect(isSafeNextPath(nextPath) ? nextPath : "/")
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
  redirect("/login")
}

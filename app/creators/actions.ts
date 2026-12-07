"use server"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { creators } from "@/lib/db/schema"
import { newId } from "@/lib/bd/form"
import { creatorValues } from "@/lib/bd/creator-form"

export async function createCreator(form: FormData) {
  const values = creatorValues(form)
  const exists = await db.select({ id: creators.id }).from(creators).where(eq(creators.douyinId, values.douyinId)).limit(1)
  if (exists.length) throw new Error("该抖音号已存在，不会覆盖原达人")
  const id = newId("creator")
  await db.insert(creators).values({ id, ...values, createdAt: new Date().toISOString() })
  revalidatePath("/creators"); revalidatePath("/")
  redirect(`/creators/${id}`)
}

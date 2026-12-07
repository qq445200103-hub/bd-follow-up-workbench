"use server"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { creators } from "@/lib/db/schema"
import { isBdStage } from "@/lib/bd/constants"

export async function moveStage(form: FormData) {
  const creatorId = String(form.get("creator_id") || ""), stage = String(form.get("stage") || "")
  if (!creatorId || !isBdStage(stage)) throw new Error("状态无效")
  await db.update(creators).set({ status: stage, updatedAt: new Date().toISOString() }).where(eq(creators.id, creatorId))
  revalidatePath("/pipeline"); revalidatePath("/creators"); revalidatePath(`/creators/${creatorId}`); revalidatePath("/")
}

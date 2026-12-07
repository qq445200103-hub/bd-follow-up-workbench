"use server"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { creatorProductMatches, creators, interactions, products, tasks } from "@/lib/db/schema"
import { creatorValues } from "@/lib/bd/creator-form"
import { dateTimeValue, newId, numberValue, textValue } from "@/lib/bd/form"
import { CREATOR_GRADES, PRODUCT_MATCH_STATUSES } from "@/lib/bd/constants"
import { addCalendarDays, nextFollowupSuggestion } from "@/lib/bd/qualification"

async function syncFollowupTask(creatorId: string, dueDate: string | null, title = "跟进达人") {
  const existing = await db.select().from(tasks).where(and(eq(tasks.creatorId, creatorId), eq(tasks.source, "creator_followup"), eq(tasks.completed, false))).limit(1)
  if (!dueDate) {
    if (existing[0]) await db.update(tasks).set({ completed: true, completedAt: new Date().toISOString() }).where(eq(tasks.id, existing[0].id))
    return
  }
  if (existing[0]) await db.update(tasks).set({ dueDate, title }).where(eq(tasks.id, existing[0].id))
  else await db.insert(tasks).values({ id: newId("task"), creatorId, title, dueDate, source: "creator_followup", createdAt: new Date().toISOString() })
}

export async function updateCreator(form: FormData) {
  const id = textValue(form, "id"); if (!id) throw new Error("缺少达人 ID")
  const nextFollowupAt = dateTimeValue(form, "next_followup_at")
  await db.update(creators).set({ ...creatorValues(form), nextFollowupAt }).where(eq(creators.id, id))
  await syncFollowupTask(id, nextFollowupAt)
  revalidatePath(`/creators/${id}`); revalidatePath("/creators"); revalidatePath("/"); revalidatePath("/pipeline"); revalidatePath("/analytics")
}

export async function updateQualification(form: FormData) {
  const creatorId = textValue(form, "creator_id")
  if (!creatorId) throw new Error("缺少达人 ID")
  const grade = textValue(form, "grade") || "unrated"
  if (!(CREATOR_GRADES as readonly string[]).includes(grade)) throw new Error("达人等级无效")
  const selectedProductIds = new Set(form.getAll("product_id").map(String))
  const visibleProductIds = new Set(form.getAll("visible_product_id").map(String))
  const availableProducts = await db.select({ id: products.id }).from(products)
  const availableIds = new Set(availableProducts.map((product) => product.id))
  if ([...selectedProductIds].some((productId) => !availableIds.has(productId) || !visibleProductIds.has(productId))) throw new Error("商品选择无效")

  const existing = await db.select().from(creatorProductMatches).where(eq(creatorProductMatches.creatorId, creatorId))
  for (const match of existing) {
    if (visibleProductIds.has(match.productId) && !selectedProductIds.has(match.productId)) {
      await db.delete(creatorProductMatches).where(and(eq(creatorProductMatches.creatorId, creatorId), eq(creatorProductMatches.productId, match.productId)))
    }
  }

  const timestamp = new Date().toISOString()
  await db.update(creators).set({ grade, gradeReason: textValue(form, "grade_reason"), updatedAt: timestamp }).where(eq(creators.id, creatorId))
  for (const productId of selectedProductIds) {
    const status = textValue(form, `match_status:${productId}`) || "suggested"
    if (!(PRODUCT_MATCH_STATUSES as readonly string[]).includes(status)) throw new Error("商品匹配状态无效")
    const values = {
      creatorId, productId, fitScore: numberValue(form, `fit_score:${productId}`),
      priority: Math.trunc(numberValue(form, `priority:${productId}`) ?? 0),
      reason: textValue(form, `match_reason:${productId}`), status, updatedAt: timestamp,
    }
    await db.insert(creatorProductMatches).values({ ...values, createdAt: timestamp }).onConflictDoUpdate({
      target: [creatorProductMatches.creatorId, creatorProductMatches.productId],
      set: values,
    })
  }
  revalidatePath(`/creators/${creatorId}`); revalidatePath("/analytics")
}

export async function recordQuickContact(form: FormData) {
  const creatorId = textValue(form, "creator_id")
  if (!creatorId) throw new Error("缺少达人 ID")
  const priorOutbound = await db.select({ id: interactions.id }).from(interactions).where(and(eq(interactions.creatorId, creatorId), eq(interactions.direction, "outbound")))
  const suggestion = nextFollowupSuggestion(priorOutbound.length)
  const timestamp = new Date().toISOString()

  if (suggestion.action === "paused") {
    await db.insert(interactions).values({ id: newId("interaction"), creatorId, channel: "douyin", direction: "outbound", content: "多次联系仍无回复，暂停跟进", contactedAt: timestamp, result: "paused", nextAction: "有新线索时再恢复", createdAt: timestamp })
    await db.update(creators).set({ status: "paused", lastContactAt: timestamp, nextFollowupAt: null, updatedAt: timestamp }).where(eq(creators.id, creatorId))
    await syncFollowupTask(creatorId, null)
  } else {
    const manualFollowup = dateTimeValue(form, "next_followup_at")
    const nextFollowupAt = manualFollowup || addCalendarDays(new Date(timestamp), suggestion.days).toISOString()
    const firstContact = priorOutbound.length === 0
    await db.insert(interactions).values({ id: newId("interaction"), creatorId, channel: "douyin", direction: "outbound", content: firstContact ? "已人工发送首轮建联文案" : "已人工发送再次跟进", contactedAt: timestamp, result: firstContact ? "contacted" : "no_reply", nextAction: `${suggestion.days} 天后跟进`, createdAt: timestamp })
    await db.update(creators).set({ status: "contacted", lastContactAt: timestamp, nextFollowupAt, updatedAt: timestamp }).where(eq(creators.id, creatorId))
    await syncFollowupTask(creatorId, nextFollowupAt, `${suggestion.days} 天后跟进`)
  }
  revalidatePath(`/creators/${creatorId}`); revalidatePath("/creators"); revalidatePath("/"); revalidatePath("/tasks"); revalidatePath("/pipeline"); revalidatePath("/analytics")
}

export async function addInteraction(form: FormData) {
  const creatorId = textValue(form, "creator_id"), content = textValue(form, "content"), channel = textValue(form, "channel"), direction = textValue(form, "direction")
  if (!creatorId || !content || !channel || !direction) throw new Error("沟通渠道、方向和内容不能为空")
  const contactedAt = dateTimeValue(form, "contacted_at") || new Date().toISOString(), nextFollowupAt = dateTimeValue(form, "next_followup_at")
  await db.insert(interactions).values({ id: newId("interaction"), creatorId, channel, direction, content, contactedAt, result: textValue(form, "result"), nextAction: textValue(form, "next_action"), createdAt: new Date().toISOString() })
  const [creator] = await db.select({ status: creators.status }).from(creators).where(eq(creators.id, creatorId)).limit(1)
  const shouldMarkReplied = direction === "inbound" && creator && ["target", "pending_contact", "contacted"].includes(creator.status)
  await db.update(creators).set({ lastContactAt: contactedAt, nextFollowupAt, updatedAt: new Date().toISOString(), ...(shouldMarkReplied ? { status: "replied" } : {}) }).where(eq(creators.id, creatorId))
  await syncFollowupTask(creatorId, nextFollowupAt, textValue(form, "next_action") || "跟进达人")
  revalidatePath(`/creators/${creatorId}`); revalidatePath("/"); revalidatePath("/tasks"); revalidatePath("/pipeline"); revalidatePath("/analytics")
}

export async function completeTask(form: FormData) {
  const id = textValue(form, "task_id"), creatorId = textValue(form, "creator_id"); if (!id) return
  await db.update(tasks).set({ completed: true, completedAt: new Date().toISOString() }).where(eq(tasks.id, id))
  if (creatorId) { await db.update(creators).set({ nextFollowupAt: null, updatedAt: new Date().toISOString() }).where(eq(creators.id, creatorId)); revalidatePath(`/creators/${creatorId}`) }
  revalidatePath("/"); revalidatePath("/tasks")
}

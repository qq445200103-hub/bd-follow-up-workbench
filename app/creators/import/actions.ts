"use server"
import { eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { creators } from "@/lib/db/schema"
import { parseCreatorCsv } from "@/lib/import/creator-csv"
import { newId } from "@/lib/bd/form"

export async function importCreators(form: FormData) {
  const file = form.get("csv_file")
  if (!(file instanceof File) || file.size === 0) redirect("/creators/import?error=请选择CSV文件")
  const parsed = parseCreatorCsv(await file.text())
  let imported = 0
  const errors = parsed.errors.map((item) => `第${item.row}行：${item.message}`)
  for (const row of parsed.rows) {
    const exists = await db.select({ id: creators.id }).from(creators).where(eq(creators.douyinId, row.douyinId)).limit(1)
    if (exists.length) { errors.push(`抖音号 ${row.douyinId} 已存在，未覆盖`); continue }
    const timestamp = new Date().toISOString()
    await db.insert(creators).values({ id: newId("creator"), name: row.creatorName, douyinId: row.douyinId, profileUrl: row.profileUrl, category: row.category, followers: row.followers, views30d: row.views30d, gmv30dMin: row.gmv30dMin, gmv30dMax: row.gmv30dMax, videoProductCount: row.videoProductCount, liveProductCount: row.liveProductCount, showcaseProductCount: row.showcaseProductCount, contactInfo: row.contactInfo, notes: row.notes, grade: "unrated", status: "target", primarySalesChannel: "unknown", createdAt: timestamp, updatedAt: timestamp })
    imported++
  }
  const query = new URLSearchParams({ imported: String(imported), errors: JSON.stringify(errors.slice(0, 20)) })
  redirect(`/creators/import?${query}`)
}

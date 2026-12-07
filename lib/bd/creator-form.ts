import { BD_STAGES, CREATOR_GRADES, SALES_CHANNELS } from "./constants"
import { numberValue, textValue } from "./form"

export function creatorValues(form: FormData) {
  const name = textValue(form, "name"), douyinId = textValue(form, "douyin_id")?.toLowerCase()
  if (!name || !douyinId) throw new Error("达人名称和抖音号不能为空")
  const grade = textValue(form, "grade") || "unrated", status = textValue(form, "status") || "target", channel = textValue(form, "primary_sales_channel") || "unknown"
  if (!(CREATOR_GRADES as readonly string[]).includes(grade) || !(BD_STAGES as readonly string[]).includes(status) || !(SALES_CHANNELS as readonly string[]).includes(channel)) throw new Error("达人枚举字段无效")
  return { name, douyinId, profileUrl: textValue(form, "profile_url"), category: textValue(form, "category"), followers: numberValue(form, "followers"), views30d: numberValue(form, "views_30d"), gmv30dMin: numberValue(form, "gmv_30d_min"), gmv30dMax: numberValue(form, "gmv_30d_max"), videoProductCount: numberValue(form, "video_product_count"), liveProductCount: numberValue(form, "live_product_count"), showcaseProductCount: numberValue(form, "showcase_product_count"), primarySalesChannel: channel, contactInfo: textValue(form, "contact_info"), agency: textValue(form, "agency"), grade, gradeReason: textValue(form, "grade_reason"), status, notes: textValue(form, "notes"), updatedAt: new Date().toISOString() }
}

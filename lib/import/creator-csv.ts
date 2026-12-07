import { parse } from "csv-parse/sync"

export const CREATOR_CSV_HEADERS = [
  "creator_name", "douyin_id", "profile_url", "category", "followers", "views_30d",
  "gmv_30d_min", "gmv_30d_max", "video_product_count", "live_product_count",
  "showcase_product_count", "contact_info", "notes",
] as const

export type CreatorCsvRow = {
  creatorName: string
  douyinId: string
  profileUrl: string | null
  category: string | null
  followers: number | null
  views30d: number | null
  gmv30dMin: number | null
  gmv30dMax: number | null
  videoProductCount: number | null
  liveProductCount: number | null
  showcaseProductCount: number | null
  contactInfo: string | null
  notes: string | null
}

export type CreatorCsvError = { row: number; message: string }

function nullableNumber(value: unknown, field: string): number | null {
  const text = String(value ?? "").trim().replaceAll(",", "")
  if (!text) return null
  const number = Number(text)
  if (!Number.isFinite(number) || number < 0) throw new Error(`${field} 必须是非负数字`)
  return number
}

export function parseCreatorCsv(csv: string): { rows: CreatorCsvRow[]; errors: CreatorCsvError[] } {
  let records: Record<string, string>[]
  try {
    records = parse(csv, { columns: true, bom: true, skip_empty_lines: true, trim: true, relax_column_count: true })
  } catch (error) {
    return { rows: [], errors: [{ row: 1, message: `CSV 无法解析：${(error as Error).message}` }] }
  }

  const rows: CreatorCsvRow[] = []
  const errors: CreatorCsvError[] = []
  const seen = new Set<string>()

  records.forEach((record, index) => {
    const row = index + 2
    try {
      const creatorName = String(record.creator_name ?? "").trim()
      const douyinId = String(record.douyin_id ?? "").trim().toLowerCase()
      if (!creatorName) throw new Error("creator_name 不能为空")
      if (!douyinId) throw new Error("douyin_id 不能为空")
      if (seen.has(douyinId)) throw new Error(`douyin_id ${douyinId} 在本批次重复`)
      seen.add(douyinId)
      rows.push({
        creatorName,
        douyinId,
        profileUrl: record.profile_url?.trim() || null,
        category: record.category?.trim() || null,
        followers: nullableNumber(record.followers, "followers"),
        views30d: nullableNumber(record.views_30d, "views_30d"),
        gmv30dMin: nullableNumber(record.gmv_30d_min, "gmv_30d_min"),
        gmv30dMax: nullableNumber(record.gmv_30d_max, "gmv_30d_max"),
        videoProductCount: nullableNumber(record.video_product_count, "video_product_count"),
        liveProductCount: nullableNumber(record.live_product_count, "live_product_count"),
        showcaseProductCount: nullableNumber(record.showcase_product_count, "showcase_product_count"),
        contactInfo: record.contact_info?.trim() || null,
        notes: record.notes?.trim() || null,
      })
    } catch (error) {
      errors.push({ row, message: (error as Error).message })
    }
  })

  return { rows, errors }
}

export const BD_STAGES = [
  "target",
  "pending_contact",
  "contacted",
  "replied",
  "interested",
  "sample_sent",
  "scheduled",
  "published",
  "converted",
  "long_term",
  "paused",
  "rejected",
] as const

export type BdStage = (typeof BD_STAGES)[number]

export const BD_STAGE_LABELS: Record<BdStage, string> = {
  target: "目标达人",
  pending_contact: "待联系",
  contacted: "已联系",
  replied: "已回复",
  interested: "有意向",
  sample_sent: "已寄样",
  scheduled: "已排期",
  published: "已发布",
  converted: "已出单",
  long_term: "长期合作",
  paused: "暂停",
  rejected: "拒绝",
}

export const CREATOR_GRADES = ["A", "B", "C", "unrated"] as const
export type CreatorGrade = (typeof CREATOR_GRADES)[number]

export const GRADE_LABELS: Record<CreatorGrade, string> = {
  A: "A级",
  B: "B级",
  C: "C级",
  unrated: "待评级",
}

export const SALES_CHANNELS = ["video", "live", "showcase", "mixed", "unknown"] as const
export type SalesChannel = (typeof SALES_CHANNELS)[number]

export const SALES_CHANNEL_LABELS: Record<SalesChannel, string> = {
  video: "短视频",
  live: "直播",
  showcase: "橱窗",
  mixed: "混合",
  unknown: "未知",
}

export const CONTACT_CHANNELS = ["douyin", "wechat", "phone", "email", "other"] as const
export const CONTACT_CHANNEL_LABELS: Record<(typeof CONTACT_CHANNELS)[number], string> = {
  douyin: "抖音私信",
  wechat: "微信",
  phone: "电话",
  email: "邮件",
  other: "其他",
}

export const PRODUCT_MATCH_STATUSES = ["suggested", "contacted", "interested", "testing", "converted", "rejected"] as const
export type ProductMatchStatus = (typeof PRODUCT_MATCH_STATUSES)[number]
export const PRODUCT_MATCH_STATUS_LABELS: Record<ProductMatchStatus, string> = {
  suggested: "建议合作",
  contacted: "已联系",
  interested: "有意向",
  testing: "测试中",
  converted: "已转化",
  rejected: "不适合",
}

export function isBdStage(value: string): value is BdStage {
  return (BD_STAGES as readonly string[]).includes(value)
}

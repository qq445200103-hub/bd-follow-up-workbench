import type { SalesChannel } from "./constants"

export type OutreachTemplateKey =
  | "adidas-general" | "adidas-video" | "adidas-live"
  | "avocado-general" | "avocado-diet" | "avocado-food"

export function suggestedOutreachTemplate(channel: SalesChannel): OutreachTemplateKey {
  if (channel === "video") return "adidas-video"
  if (channel === "live") return "adidas-live"
  return "adidas-general"
}

function adidasMessage(template: OutreachTemplateKey): string[] {
  const personalized = template === "adidas-video"
    ? "看了你最近的训练内容，我们的健身手套、护腕和发带挺适合直接植入训练视频。"
    : template === "adidas-live"
      ? "看了你直播间的运动/健身品类，我们这边有几款价格带比较适合直播间转化的产品。"
      : "看了下你的账号内容，和我们运动品类挺匹配的，我这边可以给你发几款目前比较适合带的货盘，包含到手价、佣金和核心卖点。"

  return [
    "你好，我是小吴，目前负责阿迪达斯抖音授权店铺的达人商务合作，很高兴认识你！",
    "我们主营阿迪达斯健身手套、护腕、运动发带、魔术头巾等运动配件，正品授权、现货直发，支持7天无理由。",
    personalized,
    "基础佣金目前可以做到20%，如果有适合主推的款，可以再单独谈更高佣金；短视频、直播都可以合作，数据好的内容商家也可以配合投流。",
  ]
}

function avocadoMessage(template: OutreachTemplateKey): string[] {
  const personalized = template === "avocado-diet"
    ? "看了你最近的减脂饮食/轻食内容，这款牛油果比较容易自然植入早餐、沙拉、减脂餐等场景。"
    : template === "avocado-food"
      ? "看了你最近的美食内容，这款主要突出成熟度、口感和即食体验，比较适合做开果、试吃和料理内容。"
      : "看了下你的账号内容，和轻食/减脂/健康饮食方向比较匹配，所以想和你聊下合作。"

  return [
    "你好，我是小吴，目前负责闪鲜猩球的达人商务合作，很高兴认识你！",
    "我们主要做轻食、低卡、健康食品，目前重点推广的是秘鲁树上熟即食牛油果。",
    personalized,
    "目前主推规格是6颗装，160–180g/颗，到手价79.9元，基础佣金25%，顺丰发货。产品主要卖点是树上高成熟度采摘、口感和干物质表现，适合短视频和直播带货。",
    "如果你有兴趣，我把详细货盘和产品资料发你看看。",
  ]
}

export function buildOutreachMessage(creatorName: string, template: OutreachTemplateKey): string {
  const paragraphs = template.startsWith("avocado-") ? avocadoMessage(template) : adidasMessage(template)
  return `${creatorName}你好！\n\n${paragraphs.join("\n\n")}\n\n这条文案需人工确认后发送。`
}

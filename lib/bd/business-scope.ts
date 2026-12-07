export const BUSINESS_SCOPES = ["adidas", "all", "avocado"] as const
export type BusinessScope = (typeof BUSINESS_SCOPES)[number]

type ProductLike = { id: string; merchantName: string }
type MatchLike = { creatorId: string; productId: string }

export function parseBusinessScope(value: string | undefined): BusinessScope {
  return value === "all" || value === "avocado" ? value : "adidas"
}

export function productInBusinessScope(product: ProductLike, scope: BusinessScope): boolean {
  if (scope === "all") return true
  if (scope === "avocado") return product.merchantName === "闪鲜猩球"
  return product.merchantName.includes("阿迪达斯")
}

export function creatorIdsInBusinessScope(matches: MatchLike[], products: ProductLike[], scope: BusinessScope): Set<string> {
  if (scope === "all") return new Set(matches.map((match) => match.creatorId))
  const allowedProducts = new Set(products.filter((product) => productInBusinessScope(product, scope)).map((product) => product.id))
  return new Set(matches.filter((match) => allowedProducts.has(match.productId)).map((match) => match.creatorId))
}

export const BUSINESS_SCOPE_LABELS: Record<BusinessScope, string> = {
  adidas: "阿迪达斯",
  all: "查看全部",
  avocado: "闪鲜猩球（暂缓）",
}

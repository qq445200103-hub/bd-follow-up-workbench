import type { CreatorProductMatch, Product } from "@/lib/db/schema"
import { PRODUCT_MATCH_STATUSES, PRODUCT_MATCH_STATUS_LABELS } from "@/lib/bd/constants"
import { inputClass } from "./page-shell"

export function ProductMatchForm({ products, matches }: { products: Product[]; matches: CreatorProductMatch[] }) {
  const matchByProduct = new Map(matches.map((match) => [match.productId, match]))
  return <div className="space-y-3">{products.map((product) => {
    const match = matchByProduct.get(product.id)
    return <div key={product.id} className="block rounded-lg border border-stone-200 bg-stone-50 p-3">
      <input type="hidden" name="visible_product_id" value={product.id} />
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="product_id" value={product.id} defaultChecked={Boolean(match)} />{product.brand} · {product.productName}</label>
      <div className="mt-3 grid gap-3 sm:grid-cols-[90px_90px_130px_1fr]">
        <span className="grid gap-1 text-xs text-stone-500">匹配分<input name={`fit_score:${product.id}`} type="number" min="0" max="100" defaultValue={match?.fitScore ?? ""} className={inputClass} /></span>
        <span className="grid gap-1 text-xs text-stone-500">优先级<input name={`priority:${product.id}`} type="number" min="0" defaultValue={match?.priority ?? 0} className={inputClass} /></span>
        <span className="grid gap-1 text-xs text-stone-500">合作状态<select name={`match_status:${product.id}`} defaultValue={match?.status ?? "suggested"} className={inputClass}>{PRODUCT_MATCH_STATUSES.map((status) => <option key={status} value={status}>{PRODUCT_MATCH_STATUS_LABELS[status]}</option>)}</select></span>
        <span className="grid gap-1 text-xs text-stone-500">匹配理由<input name={`match_reason:${product.id}`} defaultValue={match?.reason ?? ""} className={inputClass} /></span>
      </div>
    </div>
  })}</div>
}

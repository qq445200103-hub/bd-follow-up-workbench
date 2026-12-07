import Link from "next/link"
import { BUSINESS_SCOPES, BUSINESS_SCOPE_LABELS, type BusinessScope } from "@/lib/bd/business-scope"

export function BusinessScopeToggle({ current, basePath }: { current: BusinessScope; basePath: string }) {
  return <div className="flex flex-wrap gap-2">{BUSINESS_SCOPES.map((scope) => <Link key={scope} href={scope === "adidas" ? basePath : `${basePath}?business=${scope}`} className={`rounded-full px-3 py-1.5 text-xs font-medium ${current === scope ? "bg-[#132a22] text-white" : "border border-stone-300 bg-white text-stone-600 hover:border-emerald-700"}`}>{BUSINESS_SCOPE_LABELS[scope]}</Link>)}</div>
}

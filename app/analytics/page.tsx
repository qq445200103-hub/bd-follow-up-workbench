import { db } from "@/lib/db"
import { creatorProductMatches, creators, products } from "@/lib/db/schema"
import { PageShell } from "@/components/page-shell"
import { BusinessScopeToggle } from "@/components/business-scope-toggle"
import { calculateFunnel } from "@/lib/bd/funnel"
import { BUSINESS_SCOPE_LABELS, creatorIdsInBusinessScope, parseBusinessScope } from "@/lib/bd/business-scope"

export const dynamic = "force-dynamic"

const countLabels = [
  ["target", "目标达人"], ["contacted", "已联系"], ["replied", "已回复"], ["interested", "有意向"],
  ["sampleSent", "已寄样"], ["scheduled", "已排期"], ["published", "已发布"], ["converted", "已出单"],
] as const

function FunnelCards({ statuses }: { statuses: string[] }) {
  const funnel = calculateFunnel(statuses)
  return <>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{countLabels.map(([key, label]) => <div key={key} className="rounded-lg border border-stone-100 bg-stone-50 p-4"><div className="text-xs text-stone-500">{label}</div><div className="mt-1 font-serif text-2xl">{funnel.counts[key]}</div></div>)}</div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
      ["回复率", funnel.rates.reply, "已回复 ÷ 已联系"], ["意向率", funnel.rates.interest, "有意向 ÷ 已回复"],
      ["发布率", funnel.rates.publish, "已发布 ÷ 有意向"], ["出单率", funnel.rates.convert, "已出单 ÷ 已发布"],
    ].map(([label, value, formula]) => <div key={label} className="rounded-lg bg-emerald-950 p-4 text-white"><div className="text-xs text-emerald-100">{label}</div><div className="mt-1 font-serif text-2xl">{value}%</div><div className="mt-1 text-[11px] text-emerald-200/70">{formula}</div></div>)}</div>
  </>
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const scope = parseBusinessScope((await searchParams).business)
  const [creatorRows, productRows, matchRows] = await Promise.all([db.select().from(creators), db.select().from(products), db.select().from(creatorProductMatches)])
  const scopedIds = creatorIdsInBusinessScope(matchRows, productRows, scope)
  const scopedCreators = scope === "all" ? creatorRows : creatorRows.filter((creator) => scopedIds.has(creator.id))

  return <PageShell eyebrow="Review" title="数据复盘" description="默认只统计当前启用的阿迪达斯业务；可主动切换查看全部或暂缓业务。" actions={<BusinessScopeToggle current={scope} basePath="/analytics" />}>
    {scope === "avocado" && <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">闪鲜猩球状态：暂缓 / 待启动</div>}
    <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-end justify-between"><h2 className="font-serif text-xl">{BUSINESS_SCOPE_LABELS[scope]} BD 漏斗</h2><span className="text-xs text-stone-500">匹配达人 {scopedCreators.length}</span></div><FunnelCards statuses={scopedCreators.map((creator) => creator.status)} /></section>
  </PageShell>
}

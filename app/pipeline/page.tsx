import Link from "next/link"
import { asc } from "drizzle-orm"
import { db } from "@/lib/db"
import { creatorProductMatches, creators, products } from "@/lib/db/schema"
import { BD_STAGES, BD_STAGE_LABELS, type BdStage } from "@/lib/bd/constants"
import { PageShell } from "@/components/page-shell"
import { BusinessScopeToggle } from "@/components/business-scope-toggle"
import { creatorIdsInBusinessScope, parseBusinessScope } from "@/lib/bd/business-scope"
import { moveStage } from "./actions"

export const dynamic = "force-dynamic"
export default async function PipelinePage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const scope = parseBusinessScope((await searchParams).business)
  const [allRows, productRows, matchRows] = await Promise.all([db.select().from(creators).orderBy(asc(creators.name)), db.select().from(products), db.select().from(creatorProductMatches)])
  const scopedIds = creatorIdsInBusinessScope(matchRows, productRows, scope)
  const rows = scope === "all" ? allRows : allRows.filter((creator) => scopedIds.has(creator.id))
  return <PageShell eyebrow="BD pipeline" title="BD 看板" description="默认只显示阿迪达斯业务；状态变更不会自动发送消息。" actions={<BusinessScopeToggle current={scope} basePath="/pipeline" />}><div className="overflow-x-auto pb-4"><div className="flex min-w-max gap-3">{BD_STAGES.map((stage) => { const stageRows = rows.filter((creator) => creator.status === stage); return <section key={stage} className="w-72 shrink-0"><div className="flex items-center justify-between rounded-t-xl bg-[#132a22] px-4 py-3 text-white"><h2 className="text-sm font-semibold">{BD_STAGE_LABELS[stage]}</h2><span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">{stageRows.length}</span></div><div className="min-h-80 space-y-3 rounded-b-xl border border-t-0 border-stone-200 bg-stone-100/70 p-3">{stageRows.map((creator) => <article key={creator.id} className="rounded-lg border border-stone-200 bg-white p-3 shadow-sm"><Link href={`/creators/${creator.id}${scope === "adidas" ? "" : `?business=${scope}`}`} className="text-sm font-medium text-emerald-900 hover:underline">{creator.name}</Link><div className="mt-1 text-xs text-stone-500">{creator.douyinId} · {creator.grade === "unrated" ? "待评级" : `${creator.grade}级`}</div><form action={moveStage} className="mt-3 flex gap-2"><input type="hidden" name="creator_id" value={creator.id} /><select name="stage" defaultValue={creator.status} className="min-w-0 flex-1 rounded-md border border-stone-300 px-2 py-1 text-xs">{BD_STAGES.map((value) => <option key={value} value={value}>{BD_STAGE_LABELS[value]}</option>)}</select><button className="rounded-md bg-stone-900 px-2 py-1 text-xs text-white">移动</button></form></article>)}{stageRows.length === 0 && <div className="py-10 text-center text-xs text-stone-400">暂无达人</div>}</div></section> })}</div></div></PageShell>
}

import Link from "next/link"
import { asc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { creatorProductMatches, creators, products, tasks } from "@/lib/db/schema"
import { PageShell } from "@/components/page-shell"
import { BusinessScopeToggle } from "@/components/business-scope-toggle"
import { creatorIdsInBusinessScope, parseBusinessScope, productInBusinessScope } from "@/lib/bd/business-scope"
import { classifyFollowup, isWithinNextDays } from "@/lib/bd/followups"
import { formatDateTime } from "@/lib/bd/format"
import { completeTask } from "./creators/[id]/actions"

export const dynamic = "force-dynamic"
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ business?: string }> }) {
  const scope = parseBusinessScope((await searchParams).business)
  const [allCreatorRows, allProductRows, matchRows, allOpenTasks] = await Promise.all([db.select().from(creators), db.select().from(products), db.select().from(creatorProductMatches), db.select().from(tasks).where(eq(tasks.completed, false)).orderBy(asc(tasks.dueDate))])
  const scopedCreatorIds = creatorIdsInBusinessScope(matchRows, allProductRows, scope)
  const creatorRows = scope === "all" ? allCreatorRows : allCreatorRows.filter((creator) => scopedCreatorIds.has(creator.id))
  const productRows = allProductRows.filter((product) => productInBusinessScope(product, scope))
  const openTasks = scope === "all" ? allOpenTasks : allOpenTasks.filter((task) => task.creatorId && scopedCreatorIds.has(task.creatorId))
  const creatorById = new Map(creatorRows.map((creator) => [creator.id, creator]))
  const buckets = { overdue: [] as typeof openTasks, today: [] as typeof openTasks, future: [] as typeof openTasks }
  for (const task of openTasks) if (task.dueDate) buckets[classifyFollowup(new Date(task.dueDate))].push(task)
  const nextThreeDays = buckets.future.filter((task) => task.dueDate && isWithinNextDays(new Date(task.dueDate)))
  return <PageShell eyebrow="Today" title="今日工作台" description="默认只显示当前启用的阿迪达斯业务。所有发送动作仍由你人工确认。" actions={<BusinessScopeToggle current={scope} basePath="/" />}>
    {scope === "avocado" && <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">闪鲜猩球状态：暂缓 / 待启动</div>}
    <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["业务产品", productRows.length], ["匹配达人", creatorRows.length], ["今日跟进", buckets.today.length], ["已逾期", buckets.overdue.length]].map(([label, value]) => <div key={label} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="text-xs font-semibold uppercase tracking-wider text-stone-500">{label}</div><div className="mt-2 font-serif text-3xl">{value}</div></div>)}</div>
    <div className="grid gap-6 xl:grid-cols-3"><TaskList title="已逾期" tasks={buckets.overdue} creatorById={creatorById} scope={scope} urgent /><TaskList title="今天需要跟进" tasks={buckets.today} creatorById={creatorById} scope={scope} /><TaskList title="未来 3 天" tasks={nextThreeDays} creatorById={creatorById} scope={scope} /></div>
    <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-white/60 p-6 text-sm text-stone-600">全部未来待办共 {buckets.future.length} 条。<Link href="/tasks" className="ml-2 font-medium text-emerald-800 hover:underline">查看全部跟进任务</Link></div>
  </PageShell>
}

function TaskList({ title, tasks: rows, creatorById, scope, urgent = false }: { title: string; tasks: typeof tasks.$inferSelect[]; creatorById: Map<string, typeof creators.$inferSelect>; scope: "adidas" | "all" | "avocado"; urgent?: boolean }) {
  return <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className={`font-serif text-xl ${urgent ? "text-red-800" : ""}`}>{title}</h2><div className="mt-4 space-y-3">{rows.map((task) => { const creator = task.creatorId ? creatorById.get(task.creatorId) : undefined; const href = creator ? `/creators/${creator.id}${scope === "adidas" ? "" : `?business=${scope}`}` : "#"; return <div key={task.id} className="flex items-center justify-between gap-4 rounded-lg bg-stone-50 p-3"><div><div className="text-sm font-medium">{task.title}</div><div className="mt-1 text-xs text-stone-500">{creator ? <Link href={href} className="hover:underline">{creator.name}</Link> : "通用任务"} · {formatDateTime(task.dueDate)}</div></div><form action={completeTask}><input type="hidden" name="task_id" value={task.id} />{task.creatorId && <input type="hidden" name="creator_id" value={task.creatorId} />}<button className="text-xs font-medium text-emerald-800 hover:underline">完成</button></form></div> })}{rows.length === 0 && <p className="py-5 text-center text-sm text-stone-500">暂无任务</p>}</div></section>
}

import Link from "next/link"
import { asc } from "drizzle-orm"
import { db } from "@/lib/db"
import { creators, tasks } from "@/lib/db/schema"
import { PageShell } from "@/components/page-shell"
import { classifyFollowup } from "@/lib/bd/followups"
import { formatDateTime } from "@/lib/bd/format"
import { completeTask } from "../creators/[id]/actions"

export const dynamic = "force-dynamic"
export default async function TasksPage() {
  const [allTasks, creatorRows] = await Promise.all([
    db.select().from(tasks).orderBy(asc(tasks.completed), asc(tasks.dueDate)),
    db.select().from(creators),
  ])
  const creatorById = new Map(creatorRows.map((creator) => [creator.id, creator]))
  const groups = [
    ["已逾期", allTasks.filter((task) => !task.completed && task.dueDate && classifyFollowup(new Date(task.dueDate)) === "overdue")],
    ["今天需要跟进", allTasks.filter((task) => !task.completed && task.dueDate && classifyFollowup(new Date(task.dueDate)) === "today")],
    ["未来跟进", allTasks.filter((task) => !task.completed && task.dueDate && classifyFollowup(new Date(task.dueDate)) === "future")],
    ["已完成", allTasks.filter((task) => task.completed)],
  ] as const
  return <PageShell eyebrow="Follow-ups" title="跟进任务" description="任务来自达人详情中的下次跟进时间；完成后同步清除该达人的当前跟进日期。">
    <div className="grid gap-5 lg:grid-cols-2">{groups.map(([title, rows]) => <section key={title} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between"><h2 className="font-serif text-xl">{title}</h2><span className="text-sm text-stone-500">{rows.length}</span></div>
      <div className="mt-4 space-y-3">{rows.map((task) => {
        const creator = task.creatorId ? creatorById.get(task.creatorId) : undefined
        return <article key={task.id} className="rounded-lg bg-stone-50 p-3"><div className="flex items-start justify-between gap-4"><div><div className="text-sm font-medium">{task.title}</div><div className="mt-1 text-xs text-stone-500">{creator ? <Link href={`/creators/${creator.id}`} className="hover:underline">{creator.name}</Link> : "通用任务"} · {formatDateTime(task.dueDate)}</div></div>{!task.completed && <form action={completeTask}><input type="hidden" name="task_id" value={task.id} />{task.creatorId && <input type="hidden" name="creator_id" value={task.creatorId} />}<button className="text-xs font-medium text-emerald-800 hover:underline">完成</button></form>}</div>{task.body && <p className="mt-2 text-xs text-stone-600">{task.body}</p>}</article>
      })}{rows.length === 0 && <p className="py-6 text-center text-sm text-stone-500">暂无任务</p>}</div>
    </section>)}</div>
  </PageShell>
}

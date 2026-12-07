import Link from "next/link"
import { and, asc, desc, eq } from "drizzle-orm"
import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { creatorProductMatches, creators, interactions, products, tasks } from "@/lib/db/schema"
import { PageShell, Field, inputClass, textareaClass } from "@/components/page-shell"
import { CreatorFormFields } from "@/components/creator-form-fields"
import { OutreachTemplateCard } from "@/components/outreach-template-card"
import { ProductMatchForm } from "@/components/product-match-form"
import { BusinessScopeToggle } from "@/components/business-scope-toggle"
import { CONTACT_CHANNELS, CONTACT_CHANNEL_LABELS, CREATOR_GRADES, GRADE_LABELS } from "@/lib/bd/constants"
import { formatDateTime } from "@/lib/bd/format"
import { addCalendarDays, nextFollowupSuggestion } from "@/lib/bd/qualification"
import { suggestedOutreachTemplate } from "@/lib/bd/outreach-templates"
import { parseBusinessScope, productInBusinessScope } from "@/lib/bd/business-scope"
import { addInteraction, completeTask, recordQuickContact, updateCreator, updateQualification } from "./actions"

export const dynamic = "force-dynamic"

function localDateTime(date: Date): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default async function CreatorDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ business?: string }> }) {
  const { id } = await params
  const scope = parseBusinessScope((await searchParams).business)
  const [creator] = await db.select().from(creators).where(eq(creators.id, id)).limit(1)
  if (!creator) notFound()
  const [allProductRows, matchRows, timeline, openTasks] = await Promise.all([
    db.select().from(products).orderBy(asc(products.merchantName), asc(products.productName)),
    db.select().from(creatorProductMatches).where(eq(creatorProductMatches.creatorId, id)).orderBy(asc(creatorProductMatches.priority)),
    db.select().from(interactions).where(eq(interactions.creatorId, id)).orderBy(desc(interactions.contactedAt)),
    db.select().from(tasks).where(and(eq(tasks.creatorId, id), eq(tasks.completed, false))).orderBy(asc(tasks.dueDate)),
  ])
  const productRows = allProductRows.filter((product) => productInBusinessScope(product, scope))
  const outboundCount = timeline.filter((item) => item.direction === "outbound").length
  const suggestion = nextFollowupSuggestion(outboundCount)
  const now = new Date()
  const suggestedFollowup = suggestion.days ? localDateTime(addCalendarDays(now, suggestion.days)) : ""
  const quickActionLabel = outboundCount === 0 ? "已联系，安排 3 天后跟进" : outboundCount === 1 ? "再次联系，安排 7 天后跟进" : "仍无回复，暂停跟进"

  return <PageShell eyebrow="Creator profile" title={creator.name} description={`抖音 ID：${creator.douyinId || "待补充"}`} actions={<Link href="/creators" className="text-sm text-emerald-800 hover:underline">返回达人库</Link>}>
    <div className="mb-6 flex flex-wrap gap-2 text-xs">
      <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-900">{GRADE_LABELS[creator.grade as keyof typeof GRADE_LABELS] ?? creator.grade}</span>
      {creator.gradeReason && <span className="rounded-full bg-stone-200 px-3 py-1 text-stone-700">{creator.gradeReason}</span>}
      <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">已匹配 {matchRows.length} 个商品</span>
    </div>

    <div className="grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
      <section className="space-y-6">
        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-xl">人工评级与适合商品</h2><p className="mt-1 text-xs text-stone-500">默认推荐阿迪达斯；闪鲜猩球业务暂缓但数据仍保留。</p></div><BusinessScopeToggle current={scope} basePath={`/creators/${id}`} /></div>
          <form action={updateQualification} className="mt-5 space-y-5">
            <input type="hidden" name="creator_id" value={creator.id} />
            <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
              <Field label="人工等级"><select name="grade" defaultValue={creator.grade} className={inputClass}>{CREATOR_GRADES.map((grade) => <option key={grade} value={grade}>{GRADE_LABELS[grade]}</option>)}</select></Field>
              <Field label="评级理由"><input name="grade_reason" defaultValue={creator.gradeReason ?? ""} placeholder="一句话记录为什么评为这个等级" className={inputClass} /></Field>
            </div>
            <ProductMatchForm products={productRows} matches={matchRows} />
            <button className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">保存评级与商品匹配</button>
          </form>
        </section>

        <OutreachTemplateCard creatorName={creator.name} initialTemplate={scope === "avocado" ? "avocado-general" : suggestedOutreachTemplate(creator.primarySalesChannel as Parameters<typeof suggestedOutreachTemplate>[0])} />

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl">联系时间线</h2>
          <div className="mt-5 space-y-4">{timeline.map((item) => <article key={item.id} className="border-l-2 border-emerald-700 pl-4"><div className="flex flex-wrap items-center gap-2 text-xs text-stone-500"><span>{CONTACT_CHANNEL_LABELS[item.channel as keyof typeof CONTACT_CHANNEL_LABELS] || item.channel}</span><span>·</span><span>{item.direction === "outbound" ? "我方联系" : "达人回复"}</span><span>·</span><time>{formatDateTime(item.contactedAt)}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.content}</p>{item.result && <p className="mt-1 text-xs text-stone-500">结果：{item.result}</p>}{item.nextAction && <p className="mt-1 text-xs text-emerald-800">下一步：{item.nextAction}</p>}</article>)}{timeline.length === 0 && <p className="text-sm text-stone-500">还没有联系记录。</p>}</div>
        </section>

        <details className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><summary className="cursor-pointer font-medium">编辑完整达人资料</summary><form action={updateCreator} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><input type="hidden" name="id" value={creator.id} /><CreatorFormFields creator={creator} includeFollowup /><div className="sm:col-span-2 lg:col-span-4"><button className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">保存修改</button></div></form></details>
      </section>

      <aside className="space-y-6">
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
          <h2 className="font-serif text-xl">发送后快速记录</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">确认你已经人工发送后再点击。系统会更新状态、写入联系记录并建立跟进任务。</p>
          <form action={recordQuickContact} className="mt-4 grid gap-3">
            <input type="hidden" name="creator_id" value={creator.id} />
            {suggestion.days && <Field label="建议跟进时间（可修改）"><input name="next_followup_at" type="datetime-local" defaultValue={suggestedFollowup} className={inputClass} /></Field>}
            <button className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-400">{quickActionLabel}</button>
          </form>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="font-serif text-xl">记录其他沟通</h2><form action={addInteraction} className="mt-4 grid gap-4"><input type="hidden" name="creator_id" value={creator.id} /><div className="grid grid-cols-2 gap-3"><Field label="渠道"><select name="channel" className={inputClass}>{CONTACT_CHANNELS.map((value) => <option key={value} value={value}>{CONTACT_CHANNEL_LABELS[value]}</option>)}</select></Field><Field label="方向"><select name="direction" className={inputClass}><option value="outbound">我方联系</option><option value="inbound">达人回复</option></select></Field></div><Field label="联系时间"><input name="contacted_at" type="datetime-local" defaultValue={localDateTime(now)} className={inputClass} /></Field><Field label="沟通内容"><textarea name="content" required className={textareaClass} /></Field><Field label="结果"><input name="result" className={inputClass} /></Field><Field label="下一步动作"><input name="next_action" className={inputClass} /></Field><Field label="下次跟进"><input name="next_followup_at" type="datetime-local" className={inputClass} /></Field><button className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">保存联系记录</button></form></section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="font-serif text-xl">待完成跟进</h2><div className="mt-4 space-y-3">{openTasks.map((task) => <form key={task.id} action={completeTask} className="rounded-lg bg-stone-50 p-3"><input type="hidden" name="task_id" value={task.id} /><input type="hidden" name="creator_id" value={creator.id} /><div className="text-sm font-medium">{task.title}</div><div className="mt-1 text-xs text-stone-500">{formatDateTime(task.dueDate)}</div><button className="mt-2 text-xs font-medium text-emerald-800 hover:underline">标记完成</button></form>)}{openTasks.length === 0 && <p className="text-sm text-stone-500">暂无待跟进任务。</p>}</div></section>
      </aside>
    </div>
  </PageShell>
}

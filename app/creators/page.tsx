import Link from "next/link"
import { asc } from "drizzle-orm"
import { db } from "@/lib/db"
import { creators } from "@/lib/db/schema"
import { PageShell } from "@/components/page-shell"
import { CreatorFormFields } from "@/components/creator-form-fields"
import { BD_STAGE_LABELS, GRADE_LABELS, type BdStage, type CreatorGrade } from "@/lib/bd/constants"
import { formatDateTime, formatNumber } from "@/lib/bd/format"
import { createCreator } from "./actions"

export const dynamic = "force-dynamic"
export default async function CreatorsPage() {
  const rows = await db.select().from(creators).orderBy(asc(creators.name))
  return <PageShell eyebrow="Creator roster" title="达人库" description="当前默认业务为阿迪达斯；新增后进入详情页选择适合商品。缺失数据保持为空。" actions={<Link href="/creators/import" className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">CSV 导入</Link>}>
    <details className="mb-6 rounded-xl border border-stone-200 bg-white p-5 shadow-sm" open={rows.length === 0}><summary className="cursor-pointer font-medium">新增达人</summary><form action={createCreator} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><CreatorFormFields /><div className="sm:col-span-2 lg:col-span-4"><button className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">保存达人</button></div></form></details>
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-stone-100 text-xs text-stone-600"><tr><th className="px-4 py-3">达人</th><th className="px-4 py-3">类目 / 粉丝</th><th className="px-4 py-3">等级</th><th className="px-4 py-3">BD状态</th><th className="px-4 py-3">近30天播放</th><th className="px-4 py-3">下次跟进</th></tr></thead><tbody className="divide-y divide-stone-100">{rows.map((creator) => <tr key={creator.id} className="hover:bg-stone-50"><td className="px-4 py-3"><Link href={`/creators/${creator.id}`} className="font-medium text-emerald-900 hover:underline">{creator.name}</Link><div className="text-xs text-stone-500">{creator.douyinId}</div></td><td className="px-4 py-3">{creator.category || "—"}<div className="text-xs text-stone-500">{formatNumber(creator.followers)} 粉丝</div></td><td className="px-4 py-3"><span className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-900">{GRADE_LABELS[creator.grade as CreatorGrade] ?? creator.grade}</span></td><td className="px-4 py-3">{BD_STAGE_LABELS[creator.status as BdStage] ?? creator.status}</td><td className="px-4 py-3">{formatNumber(creator.views30d)}</td><td className="px-4 py-3">{formatDateTime(creator.nextFollowupAt)}</td></tr>)}{rows.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-stone-500">暂无达人，可手工新增或导入 CSV。</td></tr>}</tbody></table></div></div>
  </PageShell>
}

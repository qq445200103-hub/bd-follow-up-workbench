import type { Creator } from "@/lib/db/schema"
import { BD_STAGES, BD_STAGE_LABELS, CREATOR_GRADES, GRADE_LABELS, SALES_CHANNELS, SALES_CHANNEL_LABELS } from "@/lib/bd/constants"
import { Field, inputClass, textareaClass } from "./page-shell"

function SectionLabel({ children }: { children: string }) {
  return <div className="border-b border-stone-200 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800 sm:col-span-2 lg:col-span-4">{children}</div>
}

export function CreatorFormFields({ creator, includeFollowup = false }: { creator?: Creator; includeFollowup?: boolean }) {
  const localFollowup = creator?.nextFollowupAt ? new Date(new Date(creator.nextFollowupAt).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""
  return <>
    <SectionLabel>基础信息</SectionLabel>
    <Field label="达人名称"><input name="name" required defaultValue={creator?.name} className={inputClass} /></Field>
    <Field label="抖音 ID"><input name="douyin_id" required defaultValue={creator?.douyinId ?? ""} className={inputClass} /></Field>
    <Field label="主页链接"><input name="profile_url" type="url" defaultValue={creator?.profileUrl ?? ""} className={inputClass} /></Field>
    <Field label="内容类目"><input name="category" defaultValue={creator?.category ?? ""} className={inputClass} /></Field>

    <SectionLabel>精选联盟数据</SectionLabel>
    <Field label="粉丝数"><input name="followers" type="number" min="0" defaultValue={creator?.followers ?? ""} className={inputClass} /></Field>
    <Field label="近 30 天播放"><input name="views_30d" type="number" min="0" defaultValue={creator?.views30d ?? ""} className={inputClass} /></Field>
    <Field label="近 30 天 GMV 最低"><input name="gmv_30d_min" type="number" min="0" defaultValue={creator?.gmv30dMin ?? ""} className={inputClass} /></Field>
    <Field label="近 30 天 GMV 最高"><input name="gmv_30d_max" type="number" min="0" defaultValue={creator?.gmv30dMax ?? ""} className={inputClass} /></Field>
    <Field label="视频带货商品数"><input name="video_product_count" type="number" min="0" defaultValue={creator?.videoProductCount ?? ""} className={inputClass} /></Field>
    <Field label="直播带货商品数"><input name="live_product_count" type="number" min="0" defaultValue={creator?.liveProductCount ?? ""} className={inputClass} /></Field>
    <Field label="橱窗商品数"><input name="showcase_product_count" type="number" min="0" defaultValue={creator?.showcaseProductCount ?? ""} className={inputClass} /></Field>
    <Field label="主要销售方式"><select name="primary_sales_channel" defaultValue={creator?.primarySalesChannel ?? "unknown"} className={inputClass}>{SALES_CHANNELS.map((value) => <option key={value} value={value}>{SALES_CHANNEL_LABELS[value]}</option>)}</select></Field>

    <SectionLabel>商务信息与人工判断</SectionLabel>
    <Field label="联系方式"><input name="contact_info" defaultValue={creator?.contactInfo ?? ""} className={inputClass} /></Field>
    <Field label="MCN / 机构"><input name="agency" defaultValue={creator?.agency ?? ""} className={inputClass} /></Field>
    <Field label="人工等级"><select name="grade" defaultValue={creator?.grade ?? "unrated"} className={inputClass}>{CREATOR_GRADES.map((value) => <option key={value} value={value}>{GRADE_LABELS[value]}</option>)}</select></Field>
    <Field label="BD 状态"><select name="status" defaultValue={creator?.status ?? "target"} className={inputClass}>{BD_STAGES.map((value) => <option key={value} value={value}>{BD_STAGE_LABELS[value]}</option>)}</select></Field>
    <Field label="评级理由" className="sm:col-span-2"><textarea name="grade_reason" placeholder="例如：A，健身垂类，短视频成交稳定" defaultValue={creator?.gradeReason ?? ""} className={textareaClass} /></Field>
    {includeFollowup && <Field label="下次跟进"><input name="next_followup_at" type="datetime-local" defaultValue={localFollowup} className={inputClass} /></Field>}
    <Field label="备注" className="sm:col-span-2"><textarea name="notes" defaultValue={creator?.notes ?? ""} className={textareaClass} /></Field>
  </>
}

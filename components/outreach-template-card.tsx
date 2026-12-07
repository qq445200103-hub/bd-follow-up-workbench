"use client"

import { useMemo, useState } from "react"
import { buildOutreachMessage, type OutreachTemplateKey } from "@/lib/bd/outreach-templates"

export function OutreachTemplateCard({ creatorName, initialTemplate }: { creatorName: string; initialTemplate: OutreachTemplateKey }) {
  const [template, setTemplate] = useState<OutreachTemplateKey>(initialTemplate)
  const [copied, setCopied] = useState(false)
  const message = useMemo(() => buildOutreachMessage(creatorName, template), [creatorName, template])
  const businessName = template.startsWith("avocado-") ? "闪鲜猩球 / 牛油果" : "阿迪达斯运动配件"

  async function copyMessage() {
    await navigator.clipboard.writeText(message.replace("\n\n这条文案需人工确认后发送。", ""))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-serif text-xl">生成建联文案</h2><p className="mt-1 text-xs text-stone-500">当前：{businessName}。复制后由你人工检查并发送。</p></div>
      <select value={template} onChange={(event) => setTemplate(event.target.value as OutreachTemplateKey)} className="h-9 rounded-md border border-stone-300 bg-white px-3 text-sm">
        <optgroup label="阿迪达斯运动配件"><option value="adidas-general">通用版</option><option value="adidas-video">短视频达人版</option><option value="adidas-live">直播达人版</option></optgroup>
        <optgroup label="闪鲜猩球 / 牛油果"><option value="avocado-general">通用版</option><option value="avocado-diet">减脂 / 轻食达人版</option><option value="avocado-food">美食达人版</option></optgroup>
      </select>
    </div>
    <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg bg-stone-50 p-4 font-sans text-sm leading-6 text-stone-700">{message}</pre>
    <button type="button" onClick={copyMessage} className="mt-4 rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">{copied ? "已复制" : "一键复制"}</button>
  </section>
}

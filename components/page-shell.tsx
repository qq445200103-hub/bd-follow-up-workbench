import type { ReactNode } from "react"
export function PageShell({ title, eyebrow, description, actions, children }: { title: string; eyebrow?: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return <div className="mx-auto max-w-[1500px] p-5 md:p-8"><header className="mb-7 flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between"><div>{eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">{eyebrow}</div>}<h1 className="font-serif text-3xl tracking-tight text-stone-950">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">{description}</p>}</div>{actions}</header>{children}</div>
}
export function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) { return <label className={`grid gap-1.5 text-xs font-medium ${className}`}><span>{label}</span>{children}</label> }
export const inputClass = "h-9 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
export const textareaClass = "min-h-24 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"

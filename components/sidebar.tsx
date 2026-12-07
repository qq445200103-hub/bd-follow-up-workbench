"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, Boxes, ClipboardList, Home, Kanban, LogOut, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { logout } from "@/app/login/actions"

const nav = [
  { href: "/", label: "今日工作台", icon: Home }, { href: "/products", label: "产品库", icon: Boxes },
  { href: "/creators", label: "达人库", icon: Users }, { href: "/pipeline", label: "BD 看板", icon: Kanban },
  { href: "/tasks", label: "跟进任务", icon: ClipboardList }, { href: "/analytics", label: "数据复盘", icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  return <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-[#132a22] text-stone-50 md:flex">
    <div className="border-b border-white/10 px-6 py-6"><Link href="/" className="font-serif text-xl tracking-tight">小吴 BD 工作台</Link><div className="mt-1 text-xs tracking-[0.18em] text-emerald-100/60">DOUYIN CREATOR DESK</div></div>
    <nav className="flex-1 space-y-1 px-3 py-5">{nav.map((item) => { const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)); const Icon = item.icon; return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition", active ? "bg-[#f2d36b] text-[#132a22] shadow-sm" : "text-stone-200 hover:bg-white/10 hover:text-white")}><Icon className="h-4 w-4" />{item.label}</Link> })}</nav>
    <div className="border-t border-white/10 px-3 py-3"><form action={logout}><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-stone-300 hover:bg-white/10"><LogOut className="h-4 w-4" />退出</button></form><div className="px-3 pt-2 text-xs text-stone-500">xiaowu-bd · Phase 2</div></div>
  </aside>
}

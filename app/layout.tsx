import type { Metadata } from "next"
import "./globals.css"
import { Sidebar } from "@/components/sidebar"

export const metadata: Metadata = { title: "小吴 BD 工作台", description: "抖音达人商务合作工作台" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN" className="h-full antialiased"><body className="min-h-full bg-stone-50 text-stone-950"><div className="flex min-h-screen"><Sidebar /><main className="min-w-0 flex-1 overflow-x-auto">{children}</main></div></body></html>
}

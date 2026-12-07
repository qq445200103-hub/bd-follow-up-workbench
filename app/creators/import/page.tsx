import Link from "next/link"
import { PageShell } from "@/components/page-shell"
import { importCreators } from "./actions"

export default async function ImportPage({ searchParams }: { searchParams: Promise<{ imported?: string; errors?: string; error?: string }> }) {
  const params = await searchParams
  let errors: string[] = []
  try { errors = params.errors ? JSON.parse(params.errors) : [] } catch { errors = ["错误详情无法解析"] }
  return <PageShell eyebrow="CSV import" title="导入达人" description="逐行校验并跳过错误；已有抖音号不会被自动覆盖。Excel 请先另存为 UTF-8 CSV。" actions={<Link href="/creators" className="text-sm text-emerald-800 hover:underline">返回达人库</Link>}>
    {(params.imported || params.error) && <div className="mb-5 rounded-lg border border-stone-200 bg-white p-4 text-sm"><div className="font-medium">{params.error || `成功导入 ${params.imported} 条`}</div>{errors.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-800">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}</div>}
    <form action={importCreators} className="max-w-2xl rounded-xl border border-stone-200 bg-white p-6 shadow-sm"><input name="csv_file" type="file" accept=".csv,text/csv" required className="block w-full rounded-md border border-stone-300 p-3 text-sm" /><div className="mt-4 flex gap-3"><button className="rounded-md bg-[#132a22] px-4 py-2 text-sm font-medium text-white">校验并导入</button><a href="/api/creators/import-template" className="rounded-md border border-stone-300 px-4 py-2 text-sm">下载 CSV 模板</a></div></form>
  </PageShell>
}

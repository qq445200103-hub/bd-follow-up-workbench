import { LoginForm } from "./login-form"

export const dynamic = "force-dynamic"

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const params = await searchParams
  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100 p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-emerald-950">小吴 BD 工作台</h1>
          <p className="text-sm text-stone-500 mt-1">输入工作台访问密码</p>
        </div>
        <LoginForm next={params.next} error={params.error} />
      </div>
    </div>
  )
}

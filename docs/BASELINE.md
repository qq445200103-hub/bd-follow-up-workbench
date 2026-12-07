# Creator CRM 原版基线

- 上游：`alongot/creator-crm`
- 固定提交：`2220646f38cc03ad9efc8fbf0a01fb7db89a182d`
- 建立日期：2026-10-02（Asia/Shanghai）
- Node：`v26.3.0`（当前版本；项目未声明 engines，后续正式环境采用 Node 24 LTS）
- npm：`11.16.0`
- 安装：`npm ci`，成功；未安装全局或无关工具
- 开发启动：`npm run dev`
- 生产启动：`npm run build` 后执行 `npm start`
- 数据库：PostgreSQL；原版通过 `@neondatabase/serverless` 连接，要求 `DATABASE_URL`
- Schema：`lib/db/schema.ts`；原版没有已提交的 Drizzle migration 文件
- Build：原版 `next build` 在 Node 26 / Windows 的 Turbopack 编译阶段超过 3 分钟无进展，已中止并记录；没有假定通过
- Typecheck：`npx tsc --noEmit` 通过
- Lint：项目没有 lint 脚本或配置，未运行
- Tests：项目没有自动化 test 脚本；`scripts/test-crm-flow.ts` 会修改数据库，`scripts/test-enrich.ts` 会调用外部 enrichment，未在无隔离测试库时执行
- 本地运行：当前机器未检测到 PostgreSQL、`psql` 或 Docker，因此原版没有完成数据库页面的本地交互验收

已知问题：原版认证把共享密码原值写入 Cookie；数据库驱动绑定 Neon HTTP；数据库变更依赖 `drizzle-kit push` 而非版本化 migration；部分发现与 enrichment 功能依赖外部服务。本文件只记录上游基线，不代表这些问题已修复。

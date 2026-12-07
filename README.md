# BD Follow-Up Workbench

> 对应备选清单编号：**27**（达人匹配、联系记录、今日跟进与业务复盘轻量全栈 CRM）

## 简介 / Overview
基于 Next.js + Drizzle ORM + SQLite 的极简商务拓展（BD）跟进工作台：
- 将“达人与商品匹配 → 联系日志 → 今日跟进 → 未来待办 → 业务复盘”串成清晰的单人/小团队闭环；
- 自带基础登录保护与自动化页面/持久化测试。

## 脱敏说明
- 已彻底剔除 `.secrets/`、本地数据库（`.data/`、`data/`）、生产部署脚本、真实达人联系记录与商品商业数据；请通过 `.env.example` 初始化空库或虚构演示数据。

## 快速开始
```bash
cp .env.example .env.local
npm install
npm run dev
```

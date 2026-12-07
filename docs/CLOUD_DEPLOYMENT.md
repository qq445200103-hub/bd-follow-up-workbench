# 云端部署状态

更新日期：2026-10-04

## 已部署环境

- 访问地址：`https://bd.example.com`
- 腾讯云 Ubuntu 24.04，公网 IP `YOUR_SERVER_IP`
- 当前部署版本：`2c9698b`
- 应用目录：`/opt/xiaowu-bd`，当前版本由 `/opt/xiaowu-bd/current` 指向版本化 release
- PM2 服务：`xiaowu-bd`，仅监听 `localhost:3010`
- Nginx：独立站点 `bd.example.com`，HTTP 自动跳转 HTTPS
- TLS：Let's Encrypt 证书已启用自动续期；2026-10-04 dry-run 通过
- 数据库：PostgreSQL 16，独立数据库和用户均为 `xiaowu_bd`，仅监听 localhost
- 生产密钥：仅保存在 `/opt/xiaowu-bd/shared/.env.production.local`，权限 `0600`，不进入 Git

本地开发继续默认使用 PGlite；只有设置 `DATABASE_PROVIDER=postgres` 和 `DATABASE_URL` 时才连接 PostgreSQL。

## 备份与恢复

- 备份目录：`/opt/backups/xiaowu-bd`
- 定时任务：每天 03:17 执行 `deploy/backup-xiaowu-bd.sh`
- 格式：PostgreSQL custom dump，保留最近 7 天
- 首次备份已用 `pg_restore --list` 验证可读取

恢复前应先停止写入，并在单独数据库验证备份：

```bash
createdb xiaowu_bd_restore_check
pg_restore --no-owner --no-privileges --dbname=xiaowu_bd_restore_check /opt/backups/xiaowu-bd/<backup>.dump
```

## 更新方式

从干净的本地 Git 提交生成 release 压缩包，上传到服务器后运行：

```bash
/opt/xiaowu-bd/current/deploy/update-xiaowu-bd.sh /tmp/xiaowu-bd-release.tar.gz
```

脚本会依次安装锁定依赖、执行类型检查、测试、生产构建、备份、迁移和 Seed，最后只重载 `xiaowu-bd`。健康检查失败时自动恢复到上一个 release。依赖安装强制使用 npm 官方 registry，避免服务器历史镜像地址失效。

## 验证记录

- TypeScript、17 项测试和生产构建通过
- 4 个迁移和 5 条首批产品 Seed 成功
- 登录保护生效；未登录访问业务页跳转 `/login`
- 登录态下首页、产品库、达人库、BD 看板、任务和数据复盘均返回 200
- 写入临时记录、重启 PM2、重新读取后数据仍存在，随后已清理临时记录
- 阿迪达斯 4 条产品为 `active`；闪鲜猩球牛油果 1 条产品保留为 `paused`
- PostgreSQL、Nginx 和 7 个 PM2 服务均在线，原有 6 个 PM2 服务未改动
- 服务器系统盘部署后约 83%，可用约 6.7GB；后续发布需继续观察磁盘占用
